import type { RawTsunamiEvent } from "../types/p2pquake.js";

type RawArea = NonNullable<RawTsunamiEvent["areas"]>[number];

export interface RawJmaTsunamiItem {
  Area: { Name: string };
  Category: { Kind: { Name: string; Code: string } };
  FirstHeight?: { ArrivalTime?: string; Condition?: string };
  MaxHeight?: { TsunamiHeight?: string; Condition?: string };
}

export interface RawJmaTsunami {
  Control: { Status: string };
  Head: { InfoType: string };
  Body: { Tsunami?: { Forecast?: { Item?: RawJmaTsunamiItem[] } } };
}

/** Null marks kinds that need no alert: none, lifted and slight sea-level changes. */
const GRADES: Readonly<Record<string, string | null>> = {
  "00": null,
  "50": null,
  "51": "Warning",
  "52": "MajorWarning",
  "53": "MajorWarning",
  "60": null,
  "62": "Watch",
  "71": null,
  "72": null,
  "73": null
};

const IMMEDIATE_CONDITIONS = ["ただちに津波来襲と予測", "津波到達中と推測"];

function toFullWidth(value: string): string {
  return value.replace(/[0-9.]/g, (character) => String.fromCharCode(character.charCodeAt(0) + 0xfee0));
}

/** JMA writes "3" and ">10", or words such as "巨大" when the size is still unclear. */
function describeHeight(height: RawJmaTsunamiItem["MaxHeight"]): string | null {
  const value = height?.TsunamiHeight ?? "";
  const metres = /^(>?)(\d+(?:\.\d+)?)$/.exec(value);
  if (metres) {
    return `${toFullWidth(metres[2] as string)}ｍ${metres[1] ? "超" : ""}`;
  }
  return [value, height?.Condition].find((text) => text === "巨大" || text === "高い") ?? null;
}

function parseItem({ Area, Category: { Kind }, FirstHeight, MaxHeight }: RawJmaTsunamiItem): RawArea | null {
  const grade = GRADES[Kind.Code];
  if (grade === undefined) {
    // Skipping the area could make a warning look lifted.
    throw new Error(`Unknown JMA tsunami kind: ${Kind.Code} ${Kind.Name}`);
  }
  if (grade === null) {
    return null;
  }
  const condition = FirstHeight?.Condition;
  const description = describeHeight(MaxHeight);
  return {
    name: Area.Name,
    grade,
    immediate: condition !== undefined && IMMEDIATE_CONDITIONS.includes(condition),
    firstHeight: {
      ...(FirstHeight?.ArrivalTime && { arrivalTime: FirstHeight.ArrivalTime }),
      ...(condition && { condition })
    },
    ...(description && { maxHeight: { description } })
  };
}

/** Each announcement describes the whole country, so one without alerts lifts all earlier ones. */
export function parseJmaTsunami(raw: RawJmaTsunami, issuedAt: string): RawTsunamiEvent | null {
  if (raw.Control.Status !== "通常" || raw.Head.InfoType === "取消") {
    return null;
  }
  const items = raw.Body.Tsunami?.Forecast?.Item ?? [];
  if (items.length === 0) {
    throw new Error("JMA tsunami information has no areas");
  }
  const areas = items.map(parseItem).filter((area) => area !== null);
  return {
    code: 552,
    time: issuedAt,
    cancelled: areas.length === 0,
    issue: { source: "気象庁", time: issuedAt, type: "Focus" },
    areas
  };
}
