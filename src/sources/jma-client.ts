import type { AppConfig } from "../config/env.js";
import { findPrefectureByJisCode } from "../domain/prefectures.js";
import type { RawP2PQuakeEvent, RawTsunamiEvent } from "../types/p2pquake.js";
import { parseJmaTsunami, type RawJmaTsunami } from "./jma-tsunami.js";

export interface JmaReport {
  key: string;
  eventId: string;
  report: RawP2PQuakeEvent;
}

export interface RawJmaEntry {
  eid: string;
  ctt: string;
  ttl: string;
  ift: string;
  at: string;
  anm: string;
  cod: string;
  mag: string;
  maxi: string;
  int?: { code: string; maxi: string }[];
}

const ISSUE_TYPES: Readonly<Record<string, string>> = {
  震度速報: "ScalePrompt",
  震源に関する情報: "Destination",
  "震源・震度情報": "DetailScale",
  遠地地震に関する情報: "Foreign"
};

const SCALES: Readonly<Record<string, number>> = {
  "1": 10,
  "2": 20,
  "3": 30,
  "4": 40,
  "5-": 45,
  "5+": 50,
  "6-": 55,
  "6+": 60,
  "7": 70
};

const TSUNAMI_FORECAST = "_VTSE41_";

export class JmaClient {
  private readonly etags = new Map<string, string | null>();

  constructor(private readonly config: AppConfig) {}

  /** Returns null when nothing changed since the last call. */
  async fetchReports(): Promise<JmaReport[] | null> {
    const list = await this.fetchList<RawJmaEntry>(this.config.JMA_LIST_URL);
    list?.accept();
    return list && list.entries.map(parseJmaEntry).filter((report) => report !== null);
  }

  /** Returns null when nothing changed since the last call. */
  async fetchLatestTsunami(): Promise<RawTsunamiEvent | null> {
    const listUrl = this.config.JMA_TSUNAMI_LIST_URL;
    const list = await this.fetchList<{ ctt: string; json: string }>(listUrl);
    if (!list) {
      return null;
    }
    const [latest] = list.entries
      .filter(({ json }) => json.includes(TSUNAMI_FORECAST))
      .sort((a, b) => b.ctt.localeCompare(a.ctt));
    const issuedAt = latest && parseCompactTime(latest.ctt);
    let tsunami: RawTsunamiEvent | null = null;
    if (latest && issuedAt) {
      const response = await this.request(new URL(latest.json, listUrl).href);
      tsunami = parseJmaTsunami((await response.json()) as RawJmaTsunami, issuedAt);
    }
    // Only now, so that a failure above is tried again.
    list.accept();
    return tsunami;
  }

  private async fetchList<T>(url: string): Promise<{ entries: T[]; accept: () => void } | null> {
    const etag = this.etags.get(url);
    const response = await this.request(url, etag ? { "if-none-match": etag } : {});
    if (response.status === 304) {
      return null;
    }
    const entries = (await response.json()) as T[];
    return { entries, accept: () => void this.etags.set(url, response.headers.get("etag")) };
  }

  private async request(url: string, headers: Record<string, string> = {}): Promise<Response> {
    const response = await fetch(url, { headers, signal: AbortSignal.timeout(this.config.JMA_HTTP_TIMEOUT_MS) });
    if (!response.ok && response.status !== 304) {
      throw new Error(`JMA request failed: ${response.status}`);
    }
    return response;
  }
}

/** "20261225080400" to "2026-12-25T08:04:00", in Japan time. */
function parseCompactTime(value: string): string | null {
  const parts = /^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})$/.exec(value);
  if (!parts) {
    return null;
  }
  const [, year, month, day, hour, minute, second] = parts;
  return `${year}-${month}-${day}T${hour}:${minute}:${second}`;
}

export function parseJmaEntry(entry: RawJmaEntry): JmaReport | null {
  const type = ISSUE_TYPES[entry.ttl];
  const issuedAt = parseCompactTime(entry.ctt);
  if (!type || !issuedAt || entry.ift === "取消") {
    return null;
  }

  const location = /^([+-][\d.]+)([+-][\d.]+)([+-]\d+)?\/$/.exec(entry.cod ?? "");
  const magnitude = Number.parseFloat(entry.mag);

  return {
    key: `jma:${entry.eid}:${entry.ctt}:${type}`,
    eventId: entry.eid,
    report: {
      code: 551,
      time: issuedAt,
      issue: { source: "気象庁", time: issuedAt, type },
      earthquake: {
        time: entry.at,
        maxScale: SCALES[entry.maxi] ?? -1,
        hypocenter: {
          name: entry.anm,
          latitude: location ? Number(location[1]) : -200,
          longitude: location ? Number(location[2]) : -200,
          depth: location?.[3] ? Math.abs(Number(location[3])) / 1000 : -1,
          magnitude: Number.isNaN(magnitude) ? -1 : magnitude
        }
      },
      points: (entry.int ?? []).map(({ code, maxi }) => ({
        pref: findPrefectureByJisCode(code) ?? "",
        scale: SCALES[maxi] ?? -1
      }))
    }
  };
}
