import type pino from "pino";
import { z } from "zod";
import type { AppConfig } from "../config/env.js";
import { JsonSocket } from "./json-socket.js";

const RECONNECT_DELAY_MS = 5000;
/** Wolfx asks clients not to reconnect in rapid succession. */
const MAX_RECONNECT_DELAY_MS = 60_000;

const eewSchema = z.object({
  type: z.literal("jma_eew"),
  CodeType: z.string().default(""),
  Issue: z.object({ Status: z.string() }),
  EventID: z.string().min(1),
  Serial: z.coerce.number().int(),
  AnnouncedTime: z.string(),
  OriginTime: z.string(),
  Hypocenter: z.string().nullish(),
  Latitude: z.number().nullish(),
  Longitude: z.number().nullish(),
  WarnArea: z.array(z.object({ Chiiki: z.string(), Type: z.string() })).default([]),
  isTraining: z.boolean(),
  isAssumption: z.boolean(),
  isWarn: z.boolean(),
  isCancel: z.boolean()
});

export type WolfxEew = z.infer<typeof eewSchema>;

export interface WolfxHandlers {
  onEew: (eew: WolfxEew) => Promise<void>;
}

/** JMA Earthquake Early Warnings including forecasts, which P2PQuake leaves out. */
export class WolfxClient {
  private readonly socket: JsonSocket | null;

  constructor(
    config: AppConfig,
    private readonly logger: pino.Logger
  ) {
    this.socket = config.WOLFX_WS_URL
      ? new JsonSocket(
          {
            name: "Wolfx",
            url: config.WOLFX_WS_URL,
            reconnectDelayMs: RECONNECT_DELAY_MS,
            maxReconnectDelayMs: MAX_RECONNECT_DELAY_MS
          },
          logger
        )
      : null;
  }

  get isConnected(): boolean {
    return this.socket?.isConnected ?? false;
  }

  start({ onEew }: WolfxHandlers): void {
    this.socket?.start({
      // Returns the latest one, in case it was missed while disconnected.
      onConnected: (send) => send("query_jmaeew"),
      onMessage: async (message) => {
        if (!("type" in message) || message.type !== "jma_eew") {
          return;
        }
        const result = eewSchema.safeParse(message);
        if (!result.success) {
          this.logger.warn({ issues: result.error.issues }, "Wolfx sent an unexpected early warning");
          return;
        }
        await onEew(result.data);
      }
    });
  }

  stop(): void {
    this.socket?.stop();
  }
}
