import type { WolfxEew } from "../sources/wolfx-client.js";
import type { RawEewEvent } from "../types/p2pquake.js";
import type { EewWarning } from "../types/quake.js";
import { parseP2PQuakeTimestamp } from "../utils/time.js";
import { listAreaPrefectures } from "./prefectures.js";
import { normalizeHypocenterName } from "./quake-event.js";

/** Smaller corrections of the estimated hypocenter are not worth an edit. */
const NOTICEABLE_DEGREES = 0.3;
/** Based on a single station, so the place is only where that station is. */
const LEVEL_METHOD = "最大予測震度のみの緊急地震速報";

export interface EewReport {
  eew: EewWarning;
  occurredAt: number;
  raw: string;
}

export function parseP2PQuakeEew(raw: RawEewEvent): EewReport | null {
  if (!raw.cancelled && !raw.earthquake) {
    return null;
  }
  const { hypocenter, condition, originTime } = raw.earthquake ?? { originTime: raw.issue.time };
  const isAssumed = condition === "仮定震源要素";
  const hasLocation = !isAssumed && hypocenter?.latitude !== undefined && hypocenter.latitude > -200;
  return {
    eew: {
      eventId: raw.issue.eventId,
      serial: Number(raw.issue.serial),
      issuedAt: parseP2PQuakeTimestamp(raw.issue.time),
      cancelled: raw.cancelled,
      isForecast: false,
      source: "p2pquake",
      hypocenterName: isAssumed ? null : normalizeHypocenterName(hypocenter?.name),
      latitude: hasLocation ? (hypocenter.latitude ?? null) : null,
      longitude: hasLocation ? (hypocenter.longitude ?? null) : null,
      areas: (raw.areas ?? []).map(({ pref, name }) => ({ pref, name }))
    },
    occurredAt: parseP2PQuakeTimestamp(originTime),
    raw: JSON.stringify(raw)
  };
}

/** Returns null for drills and tests. */
export function parseWolfxEew(raw: WolfxEew): EewReport | null {
  if (raw.isTraining || raw.Issue.Status !== "通常") {
    return null;
  }
  const isAssumed = raw.isAssumption || raw.CodeType === LEVEL_METHOD;
  const areas = raw.isWarn ? raw.WarnArea.filter(({ Type }) => Type === "警報") : [];
  return {
    eew: {
      eventId: raw.EventID,
      serial: raw.Serial,
      issuedAt: parseP2PQuakeTimestamp(raw.AnnouncedTime),
      cancelled: raw.isCancel,
      isForecast: !raw.isWarn,
      source: "wolfx",
      hypocenterName: isAssumed ? null : normalizeHypocenterName(raw.Hypocenter ?? undefined),
      latitude: isAssumed ? null : (raw.Latitude ?? null),
      longitude: isAssumed ? null : (raw.Longitude ?? null),
      areas: areas.map(({ Chiiki }) => ({ pref: listAreaPrefectures(Chiiki)[0] ?? Chiiki, name: Chiiki }))
    },
    occurredAt: parseP2PQuakeTimestamp(raw.OriginTime),
    raw: JSON.stringify(raw)
  };
}

/** The sources number their reports differently, so serials only compare within one source. */
export function supersedes(next: EewWarning, known: EewWarning): boolean {
  if (known.cancelled) {
    return false;
  }
  // A warning always replaces a forecast, and never turns back into one.
  if (Boolean(next.isForecast) !== Boolean(known.isForecast)) {
    return !next.isForecast;
  }
  if (next.source === (known.source ?? "p2pquake")) {
    return next.serial > known.serial;
  }
  const knownAreas = new Set(known.areas.map(({ name }) => name));
  return next.issuedAt >= known.issuedAt && next.areas.some(({ name }) => !knownAreas.has(name));
}

function hasMoved(next: number | null, known: number | null): boolean {
  return next === null || known === null ? next !== known : Math.abs(next - known) >= NOTICEABLE_DEGREES;
}

/** Reports can come every second, while Discord only allows about one edit per second. */
export function looksDifferent(next: EewWarning, known: EewWarning): boolean {
  return (
    Boolean(next.isForecast) !== Boolean(known.isForecast) ||
    next.hypocenterName !== known.hypocenterName ||
    hasMoved(next.latitude, known.latitude) ||
    hasMoved(next.longitude, known.longitude) ||
    JSON.stringify(next.areas) !== JSON.stringify(known.areas)
  );
}
