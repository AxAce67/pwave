import type pino from "pino";
import { QuakeEventRepository } from "../storage/repositories.js";
import type { RawP2PQuakeEvent, RawUserquakeEvaluation } from "../types/p2pquake.js";
import type { QuakeEvent, QuakeEventDraft, QuakeImageResult } from "../types/quake.js";
import {
  createDraftFromRawP2PQuakeEvent,
  createPreliminaryEvent,
  getIssueRank,
  getStatusRank,
  isPreliminary,
  listFeltPrefectures
} from "../domain/quake-event.js";
import { looksDifferent, supersedes, type EewReport } from "../domain/eew.js";
import { MATCH_WINDOW_MS, isAlreadyReported, matchForecast, matchReport, matchWarning } from "../domain/quake-matching.js";
import { parseP2PQuakeTimestamp } from "../utils/time.js";

export interface MergeResult {
  event: QuakeEvent;
  isNew: boolean;
  changed: boolean;
}

function buildFallbackEventId(draft: QuakeEventDraft): string {
  return `quake:${draft.canonicalEventId ?? draft.temporaryEventKey}`;
}

/** Intensity prompts always say "checking", so that tells nothing about the tsunami. */
function getTsunamiAnswer({ tsunamiStatus, issueType }: Pick<QuakeEvent, "tsunamiStatus" | "issueType">): string | null {
  return issueType === "ScalePrompt" && tsunamiStatus === "Checking" ? null : tsunamiStatus;
}

export class QuakeMergeService {
  constructor(
    private readonly events: QuakeEventRepository,
    private readonly logger: pino.Logger
  ) {}

  async ingestReport(
    raw: RawP2PQuakeEvent,
    source: "p2pquake" | "jma" = "p2pquake",
    jmaEventId: string | null = null
  ): Promise<MergeResult> {
    const draft = createDraftFromRawP2PQuakeEvent(raw, source);
    const existing = await this.findBestMatch(draft, jmaEventId);
    const fallbackId = jmaEventId ? `jma:${jmaEventId}` : (raw.id ?? buildFallbackEventId(draft));
    const merged = this.merge(existing, draft, fallbackId, source === "jma");
    merged.jmaEventId ??= jmaEventId;
    await this.events.save(merged);

    const changed = !existing || hasEventMeaningfulChanges(existing, merged);
    this.logger.info({ eventId: merged.id, source, isNew: !existing, changed }, "Merged quake report");
    return { event: merged, isNew: !existing, changed };
  }

  async ingestEew({ eew: next, occurredAt, raw }: EewReport): Promise<MergeResult | null> {
    const source = next.source ?? "p2pquake";
    const known = await this.findByOfficialId(next.eventId);

    if (next.cancelled) {
      if (!known?.eew || known.eew.cancelled) {
        return null;
      }
      return this.saveChanges(known, {
        eew: { ...known.eew, cancelled: true },
        status: known.status === "warning" || known.status === "forecast" ? "cancelled" : known.status
      });
    }
    if (known?.eew && !supersedes(next, known.eew)) {
      return null;
    }

    const existing =
      known ?? matchWarning(await this.events.findRecentCandidates(occurredAt, MATCH_WINDOW_MS), occurredAt, next);
    if (!existing) {
      return this.saveNew({
        ...createPreliminaryEvent(`eew:${next.eventId}`, occurredAt, raw, source),
        status: next.isForecast ? "forecast" : "warning",
        eew: next
      });
    }

    if (source === "wolfx" && existing.eew && !looksDifferent(next, existing.eew)) {
      const { event } = await this.saveChanges(existing, {
        eew: { ...existing.eew, serial: next.serial, issuedAt: next.issuedAt }
      });
      return { event, isNew: false, changed: false };
    }

    const result = await this.saveChanges(existing, {
      eew: next,
      sourcesSeen: existing.sourcesSeen.includes(source) ? existing.sourcesSeen : [...existing.sourcesSeen, source],
      ...(isPreliminary(existing) ? { status: next.isForecast ? ("forecast" as const) : ("warning" as const), occurredAt } : {})
    });
    // Once intensities are known, a forecast has nothing to add.
    return next.isForecast && !isPreliminary(existing) ? { ...result, changed: false } : result;
  }

  async ingestUserquake(raw: RawUserquakeEvaluation): Promise<MergeResult | null> {
    const id = `userquake:${raw.started_at}`;
    const felt = listFeltPrefectures(raw);
    const startedAt = parseP2PQuakeTimestamp(raw.started_at);
    const candidates = await this.events.findRecentCandidates(startedAt, MATCH_WINDOW_MS);
    const existing = (await this.events.findById(id)) ?? matchForecast(candidates, startedAt);
    if (existing) {
      const feltAreas = [...new Set([...existing.feltAreas, ...felt])];
      if ((existing.status !== "suspected" && existing.status !== "forecast") || feltAreas.length === existing.feltAreas.length) {
        return null;
      }
      return this.saveChanges(existing, { feltAreas });
    }

    if (isAlreadyReported(candidates, startedAt)) {
      return null;
    }

    return this.saveNew({
      ...createPreliminaryEvent(id, startedAt, JSON.stringify(raw)),
      status: "suspected",
      feltAreas: felt
    });
  }

  /** Does nothing if the event has moved on since. */
  async withdraw(eventId: string, status: QuakeEvent["status"]): Promise<QuakeEvent | null> {
    const event = await this.events.findById(eventId);
    if (event?.status !== status) {
      return null;
    }
    return (await this.saveChanges(event, { status: "withdrawn" })).event;
  }

  async applyYahooResult(eventId: string, result: QuakeImageResult): Promise<MergeResult | null> {
    const event = await this.events.findById(eventId);
    if (!event) {
      return null;
    }

    return this.saveChanges(event, {
      imageUrl: result.imageUrl ?? event.imageUrl,
      sourceUrl: result.detailUrl ?? event.sourceUrl,
      sourcesSeen: event.sourcesSeen.includes("yahoo") ? event.sourcesSeen : [...event.sourcesSeen, "yahoo"]
    });
  }

  private async findBestMatch(draft: QuakeEventDraft, jmaEventId: string | null): Promise<QuakeEvent | null> {
    const known = jmaEventId ? await this.findByOfficialId(jmaEventId) : null;
    if (known) {
      return known;
    }

    const isCompatible = (event: QuakeEvent): boolean => {
      const officialId = event.jmaEventId ?? event.eew?.eventId;
      return !jmaEventId || !officialId || officialId === jmaEventId;
    };
    const sameKey = await this.events.findByTemporaryEventKey(draft.temporaryEventKey);
    if (sameKey && isCompatible(sameKey)) {
      return sameKey;
    }
    const candidates = await this.events.findRecentCandidates(draft.occurredAt, MATCH_WINDOW_MS);
    return matchReport(candidates.filter(isCompatible), draft);
  }

  private async findByOfficialId(id: string): Promise<QuakeEvent | null> {
    return (await this.events.findByEewEventId(id)) ?? (await this.events.findByJmaEventId(id));
  }

  private async saveNew(event: QuakeEvent): Promise<MergeResult> {
    await this.events.save(event);
    this.logger.info({ eventId: event.id, status: event.status }, "Created preliminary quake event");
    return { event, isNew: true, changed: true };
  }

  private async saveChanges(existing: QuakeEvent, changes: Partial<QuakeEvent>): Promise<MergeResult> {
    const event: QuakeEvent = { ...existing, ...changes, updatedAt: Date.now() };
    await this.events.save(event);
    return { event, isNew: false, changed: hasEventMeaningfulChanges(existing, event) };
  }

  private merge(
    existing: QuakeEvent | null,
    draft: QuakeEventDraft,
    fallbackId: string,
    authoritative = false
  ): QuakeEvent {
    if (!existing) {
      const now = Date.now();
      return {
        id: fallbackId,
        canonicalEventId: draft.canonicalEventId,
        temporaryEventKey: draft.temporaryEventKey,
        jmaEventId: null,
        sourceFirst: draft.source,
        occurredAt: draft.occurredAt,
        hypocenterName: draft.hypocenterName,
        latitude: draft.latitude,
        longitude: draft.longitude,
        depthKm: draft.depthKm,
        magnitude: draft.magnitude,
        maxIntensity: draft.maxIntensity,
        tsunamiStatus: draft.tsunamiStatus,
        issueType: draft.issueType,
        status: draft.status,
        rawFastPayload: draft.rawPayload,
        rawAuthoritativePayload: authoritative ? draft.rawPayload : null,
        sourcesSeen: [draft.source],
        eew: null,
        feltAreas: [],
        intensities: draft.intensities,
        areaIntensities: draft.areaIntensities,
        lastIssuedAt: draft.issuedAt,
        imageUrl: null,
        sourceUrl: null,
        createdAt: now,
        updatedAt: now
      };
    }

    // Reports can be resent or arrive out of order: older ones only fill gaps.
    const isLatest =
      existing.lastIssuedAt === null || draft.issuedAt === null || draft.issuedAt >= existing.lastIssuedAt;
    const pick = <T>(current: T | null, incoming: T | null): T | null =>
      isLatest ? (incoming ?? current) : (current ?? incoming);
    const wasPreliminary = isPreliminary(existing);
    const isLocated = existing.hypocenterName === null && draft.hypocenterName !== null;

    const takesIntensities =
      Object.keys(draft.intensities).length > 0 && (isLatest || Object.keys(existing.intensities).length === 0);
    // JMA polling only gives prefectures: keep the finer areas while both agree.
    const keepsAreas =
      !takesIntensities ||
      (Object.keys(draft.areaIntensities).length === 0 &&
        JSON.stringify(draft.intensities) === JSON.stringify(existing.intensities));

    const merged: QuakeEvent = {
      ...existing,
      // Later reports are matched against the origin time, so replace the provisional detection time.
      occurredAt: wasPreliminary || isLocated ? draft.occurredAt : existing.occurredAt,
      canonicalEventId: pick(existing.canonicalEventId, draft.canonicalEventId),
      temporaryEventKey: isLatest ? draft.temporaryEventKey : existing.temporaryEventKey,
      hypocenterName: pick(existing.hypocenterName, draft.hypocenterName),
      latitude: pick(existing.latitude, draft.latitude),
      longitude: pick(existing.longitude, draft.longitude),
      depthKm: pick(existing.depthKm, draft.depthKm),
      magnitude: pick(existing.magnitude, draft.magnitude),
      maxIntensity: pick(existing.maxIntensity, draft.maxIntensity),
      intensities: takesIntensities ? draft.intensities : existing.intensities,
      areaIntensities: keepsAreas ? existing.areaIntensities : draft.areaIntensities,
      tsunamiStatus:
        pick(getTsunamiAnswer(existing), getTsunamiAnswer(draft)) ?? draft.tsunamiStatus ?? existing.tsunamiStatus,
      issueType:
        getIssueRank(draft.issueType) >= getIssueRank(existing.issueType) ? draft.issueType : existing.issueType,
      status:
        wasPreliminary || getStatusRank(draft.status) >= getStatusRank(existing.status) ? draft.status : existing.status,
      rawFastPayload: authoritative ? existing.rawFastPayload : draft.rawPayload,
      rawAuthoritativePayload: authoritative ? draft.rawPayload : existing.rawAuthoritativePayload,
      lastIssuedAt: pick(existing.lastIssuedAt, draft.issuedAt),
      updatedAt: Date.now()
    };

    if (!merged.sourcesSeen.includes(draft.source)) {
      merged.sourcesSeen = [...merged.sourcesSeen, draft.source];
    }

    return merged;
  }
}

const MEANINGFUL_FIELDS = [
  "canonicalEventId",
  "temporaryEventKey",
  "hypocenterName",
  "latitude",
  "longitude",
  "depthKm",
  "magnitude",
  "maxIntensity",
  "tsunamiStatus",
  "issueType",
  "status",
  "imageUrl",
  "sourceUrl"
] as const satisfies readonly (keyof QuakeEvent)[];

function hasEventMeaningfulChanges(before: QuakeEvent, after: QuakeEvent): boolean {
  return (
    before.sourcesSeen.length !== after.sourcesSeen.length ||
    before.feltAreas.length !== after.feltAreas.length ||
    JSON.stringify(before.intensities) !== JSON.stringify(after.intensities) ||
    JSON.stringify(before.areaIntensities) !== JSON.stringify(after.areaIntensities) ||
    JSON.stringify(before.eew) !== JSON.stringify(after.eew) ||
    MEANINGFUL_FIELDS.some((field) => before[field] !== after[field])
  );
}
