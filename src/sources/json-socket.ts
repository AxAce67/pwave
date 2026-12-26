import WebSocket from "ws";
import type pino from "pino";

const HEARTBEAT_INTERVAL_MS = 30_000;
const HANDSHAKE_TIMEOUT_MS = 10_000;

export interface JsonSocketOptions {
  name: string;
  url: string;
  reconnectDelayMs: number;
  /** Repeated failures double the delay up to this. Defaults to a fixed delay. */
  maxReconnectDelayMs?: number;
  handshakeTimeoutMs?: number;
}

export interface JsonSocketHandlers {
  onMessage: (message: object) => Promise<void>;
  /** Called on every connection, including reconnects. */
  onConnected: (send: (text: string) => void) => void;
}

/** A WebSocket that delivers JSON objects and always reconnects. */
export class JsonSocket {
  private socket: WebSocket | null = null;
  private reconnectTimer: NodeJS.Timeout | null = null;
  private isStopping = false;
  private failures = 0;

  constructor(
    private readonly options: JsonSocketOptions,
    private readonly logger: pino.Logger
  ) {}

  get isConnected(): boolean {
    return this.socket?.readyState === WebSocket.OPEN;
  }

  start(handlers: JsonSocketHandlers): void {
    this.isStopping = false;
    this.connect(handlers);
  }

  stop(): void {
    this.isStopping = true;
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    this.socket?.close();
    this.socket = null;
  }

  private connect(handlers: JsonSocketHandlers): void {
    const { name, url, handshakeTimeoutMs = HANDSHAKE_TIMEOUT_MS } = this.options;
    this.logger.info({ url }, `Connecting to ${name} websocket`);
    const socket = new WebSocket(url, { handshakeTimeout: handshakeTimeoutMs });
    this.socket = socket;

    socket.on("open", () => {
      this.logger.info(`${name} websocket connected`);
      this.startHeartbeat(socket);
      handlers.onConnected((text) => socket.send(text));
    });

    socket.on("message", (data) => {
      this.failures = 0;
      void this.handleMessage(data.toString(), handlers);
    });

    socket.on("error", (error) => {
      this.logger.warn({ err: error }, `${name} websocket error`);
    });

    socket.on("close", (code) => {
      this.logger.warn({ code }, `${name} websocket closed`);
      if (!this.isStopping) {
        this.scheduleReconnect(handlers);
      }
    });
  }

  private startHeartbeat(socket: WebSocket): void {
    let isAlive = true;
    socket.on("pong", () => {
      isAlive = true;
    });

    const timer = setInterval(() => {
      if (!isAlive) {
        this.logger.warn(`${this.options.name} websocket stopped responding; reconnecting`);
        socket.terminate();
        return;
      }
      isAlive = false;
      socket.ping();
    }, HEARTBEAT_INTERVAL_MS);
    socket.once("close", () => clearInterval(timer));
  }

  private scheduleReconnect(handlers: JsonSocketHandlers): void {
    if (this.reconnectTimer) {
      return;
    }

    const { reconnectDelayMs, maxReconnectDelayMs = reconnectDelayMs } = this.options;
    const delayMs = Math.min(reconnectDelayMs * 2 ** this.failures, maxReconnectDelayMs);
    this.failures = Math.min(this.failures + 1, 10);
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      this.connect(handlers);
    }, delayMs);
  }

  private async handleMessage(message: string, handlers: JsonSocketHandlers): Promise<void> {
    const { name } = this.options;
    let parsed: unknown;
    try {
      parsed = JSON.parse(message);
    } catch (error) {
      this.logger.warn({ err: error, message }, `Failed to parse ${name} message`);
      return;
    }
    if (!parsed || typeof parsed !== "object") {
      return;
    }

    try {
      await handlers.onMessage(parsed);
    } catch (error) {
      this.logger.error({ err: error }, `Failed to handle ${name} message`);
    }
  }
}
