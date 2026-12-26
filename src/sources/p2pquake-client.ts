import type pino from "pino";
import type { AppConfig } from "../config/env.js";
import type { P2PQuakeMessage } from "../types/p2pquake.js";
import { JsonSocket } from "./json-socket.js";

export interface P2PQuakeHandlers {
  onMessage: (message: P2PQuakeMessage) => Promise<void>;
  /** Called on every connection, including reconnects. */
  onConnected: () => void;
}

export class P2PQuakeClient {
  private readonly socket: JsonSocket;

  constructor(
    private readonly config: AppConfig,
    private readonly logger: pino.Logger,
    handshakeTimeoutMs?: number
  ) {
    this.socket = new JsonSocket(
      {
        name: "P2PQuake",
        url: config.P2PQUAKE_WS_URL,
        reconnectDelayMs: config.P2PQUAKE_RECONNECT_DELAY_MS,
        ...(handshakeTimeoutMs === undefined ? {} : { handshakeTimeoutMs })
      },
      logger
    );
  }

  get isConnected(): boolean {
    return this.socket.isConnected;
  }

  start({ onMessage, onConnected }: P2PQuakeHandlers): void {
    this.socket.start({
      onConnected,
      onMessage: (message) => {
        const event = message as P2PQuakeMessage;
        if (this.config.P2PQUAKE_LOG_INCOMING) {
          this.logger.info(
            {
              code: event.code,
              id: event.id ?? null,
              receivedTime: event.time ?? null,
              issue: "issue" in event ? event.issue : null
            },
            "Observed incoming P2PQuake websocket event"
          );
        }
        return onMessage(event);
      }
    });
  }

  async stop(): Promise<void> {
    this.socket.stop();
  }
}
