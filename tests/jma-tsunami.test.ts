import { afterEach, describe, expect, it, vi } from "vitest";
import { JmaClient } from "../src/sources/jma-client.js";
import { parseJmaTsunami, type RawJmaTsunami, type RawJmaTsunamiItem } from "../src/sources/jma-tsunami.js";
import { testConfig } from "./fixtures.js";

const TIME = "2024-01-01T16:22:32";

function item(name: string, code: string, rest: Partial<RawJmaTsunamiItem> = {}): RawJmaTsunamiItem {
  return { Area: { Name: name }, Category: { Kind: { Name: code, Code: code } }, ...rest };
}

function announcement(items: RawJmaTsunamiItem[], status = "通常", type = "発表"): RawJmaTsunami {
  return { Control: { Status: status }, Head: { InfoType: type }, Body: { Tsunami: { Forecast: { Item: items } } } };
}

const NOTO = announcement([
  item("石川県能登", "53", {
    FirstHeight: { Condition: "津波到達中と推測" },
    MaxHeight: { Condition: "重要", TsunamiHeight: "5" }
  }),
  item("富山県", "51", { FirstHeight: { ArrivalTime: "2024-01-01T16:20:00+09:00" }, MaxHeight: { TsunamiHeight: "3" } }),
  item("対馬", "62", { FirstHeight: { Condition: "第１波の到達を確認" }, MaxHeight: { TsunamiHeight: "1" } }),
  item("北海道太平洋沿岸東部", "71", { MaxHeight: { TsunamiHeight: "<0.2" } })
]);

const getHeights = (...values: string[]) =>
  parseJmaTsunami(announcement(values.map((TsunamiHeight) => item("富山県", "52", { MaxHeight: { TsunamiHeight } }))), TIME)
    ?.areas?.map(({ maxHeight }) => maxHeight?.description);

describe("parseJmaTsunami", () => {
  it("converts areas with alerts to the shared format", () => {
    expect(parseJmaTsunami(NOTO, TIME)).toEqual({
      code: 552,
      time: TIME,
      cancelled: false,
      issue: { source: "気象庁", time: TIME, type: "Focus" },
      areas: [
        {
          name: "石川県能登",
          grade: "MajorWarning",
          immediate: true,
          firstHeight: { condition: "津波到達中と推測" },
          maxHeight: { description: "５ｍ" }
        },
        {
          name: "富山県",
          grade: "Warning",
          immediate: false,
          firstHeight: { arrivalTime: "2024-01-01T16:20:00+09:00" },
          maxHeight: { description: "３ｍ" }
        },
        {
          name: "対馬",
          grade: "Watch",
          immediate: false,
          firstHeight: { condition: "第１波の到達を確認" },
          maxHeight: { description: "１ｍ" }
        }
      ]
    });
  });

  it("reads heights given as a limit or in words", () => {
    expect(getHeights(">10", "10", "巨大", "高い", "")).toEqual(["１０ｍ超", "１０ｍ", "巨大", "高い", undefined]);
  });

  it("treats an announcement without alerts as lifted", () => {
    const lifted = announcement([item("富山県", "60"), item("対馬", "71")]);
    expect(parseJmaTsunami(lifted, TIME)).toMatchObject({ cancelled: true, areas: [] });
  });

  it("never takes drills, withdrawn or unreadable announcements for a lifted warning", () => {
    expect(parseJmaTsunami(announcement(NOTO.Body.Tsunami?.Forecast?.Item ?? [], "訓練"), TIME)).toBeNull();
    expect(parseJmaTsunami(announcement([], "通常", "取消"), TIME)).toBeNull();
    expect(() => parseJmaTsunami(announcement([]), TIME)).toThrow();
    expect(() => parseJmaTsunami(announcement([item("富山県", "99")]), TIME)).toThrow();
  });
});

describe("JmaClient tsunami information", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("fetches the newest announcement, and again after a failure", async () => {
    const list = [
      { ctt: "20240101161254", json: "a_VTSE41_0.json" },
      { ctt: "20240101162300", json: "c_VTSE51_2.json" },
      { ctt: "20240101162232", json: "b_VTSE41_0.json" }
    ];
    const listResponse = () => new Response(JSON.stringify(list), { headers: { etag: "v1" } });
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(listResponse())
      .mockResolvedValueOnce(new Response(null, { status: 404 }))
      .mockResolvedValueOnce(listResponse())
      .mockResolvedValueOnce(new Response(JSON.stringify(NOTO)))
      .mockResolvedValueOnce(new Response(null, { status: 304 }));
    vi.stubGlobal("fetch", fetchMock);
    const client = new JmaClient(testConfig());
    await expect(client.fetchLatestTsunami()).rejects.toThrow("404");
    expect(await client.fetchLatestTsunami()).toMatchObject({ time: TIME, cancelled: false });
    expect(await client.fetchLatestTsunami()).toBeNull();
    expect(fetchMock.mock.calls[3]?.[0]).toBe("https://www.jma.go.jp/bosai/tsunami/data/b_VTSE41_0.json");
    expect(fetchMock.mock.calls[2]?.[1]).toMatchObject({ headers: {} });
    expect(fetchMock.mock.calls[4]?.[1]).toMatchObject({ headers: { "if-none-match": "v1" } });
  });
});
