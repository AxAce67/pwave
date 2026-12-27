import { setTimeout as sleep } from "node:timers/promises";
import type pino from "pino";
import type { YahooImageClient } from "../sources/yahoo-image-client.js";
import type { QuakeEventRepository } from "../storage/repositories.js";
import type { QuakeImageResult } from "../types/quake.js";

interface Lookup {
  isRunning: boolean;
  isDone: boolean;
  touchedAt: number;
}

/** Looks for Yahoo's map of a quake until it is published, once per quake at a time. */
export class ImageFinder {
  private readonly lookups = new Map<string, Lookup>();

  constructor(
    private readonly client: YahooImageClient,
    private readonly events: QuakeEventRepository,
    private readonly delaysMs: readonly number[],
    private readonly logger: pino.Logger
  ) {}

  /** Resolves to null when there is nothing new to apply. */
  async find(eventId: string, signal: AbortSignal): Promise<QuakeImageResult | null> {
    const lookup = this.lookups.get(eventId) ?? { isRunning: false, isDone: false, touchedAt: 0 };
    lookup.touchedAt = Date.now();
    this.lookups.set(eventId, lookup);
    if (lookup.isRunning || lookup.isDone || signal.aborted) {
      return null;
    }

    lookup.isRunning = true;
    try {
      const image = await this.search(eventId, signal);
      lookup.isDone = !!image?.imageUrl;
      return image;
    } finally {
      lookup.isRunning = false;
    }
  }

  pruneOlderThan(threshold: number): void {
    for (const [eventId, lookup] of this.lookups) {
      if (lookup.touchedAt < threshold && !lookup.isRunning) {
        this.lookups.delete(eventId);
      }
    }
  }

  private async search(eventId: string, signal: AbortSignal): Promise<QuakeImageResult | null> {
    const startedAt = Date.now();
    let image: QuakeImageResult | null = null;
    for (const [index, delayMs] of this.delaysMs.entries()) {
      const waitMs = startedAt + delayMs - Date.now();
      if (waitMs > 0) {
        await sleep(waitMs, undefined, { signal }).catch(() => undefined);
      }
      const event = signal.aborted ? null : await this.events.findById(eventId);
      if (!event) {
        return null;
      }
      image = await this.client.findImage(event);
      if (image.imageUrl) {
        this.logger.info({ eventId, ...image, attempt: index + 1 }, "Found Yahoo quake image");
        return image;
      }
      this.logger.debug({ eventId, ...image, attempt: index + 1 }, "Yahoo quake image not available yet");
    }
    this.logger.info({ eventId, ...image }, "Yahoo quake image was not available");
    return image;
  }
}
