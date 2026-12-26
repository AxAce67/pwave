import { createServer, type Server } from "node:http";
import type pino from "pino";

/**
 * `/live` says that the process works. `/ready` also needs every connection, so use it for alerts
 * and not for restarts: restarting does not help while another service is down.
 */
export class HealthServer {
  private server: Server | null = null;

  constructor(
    private readonly connections: Readonly<Record<string, () => boolean>>,
    /** Shown, but the bot counts as ready without them. */
    private readonly optional: Readonly<Record<string, () => boolean>>,
    private readonly logger: pino.Logger
  ) {}

  /** Returns the port in use. */
  async start(port: number): Promise<number> {
    const server = createServer((request, response) => {
      const respond = (status: number, body: object): void => {
        response.writeHead(status, { "content-type": "application/json", "cache-control": "no-store" });
        response.end(JSON.stringify(body));
      };
      if (request.url === "/live") {
        return respond(200, { ok: true });
      }
      if (request.url === "/ready") {
        const check = (group: Readonly<Record<string, () => boolean>>) =>
          Object.fromEntries(Object.entries(group).map(([name, isConnected]) => [name, isConnected()]));
        const connections = check(this.connections);
        const ok = Object.values(connections).every(Boolean);
        return respond(ok ? 200 : 503, { ok, ...connections, ...check(this.optional) });
      }
      return respond(404, { ok: false });
    });
    this.server = server;
    await new Promise<void>((resolve, reject) => {
      server.once("error", reject);
      server.listen(port, resolve);
    });
    const address = server.address();
    const actualPort = typeof address === "object" && address ? address.port : port;
    this.logger.info({ port: actualPort }, "Health server is listening");
    return actualPort;
  }

  stop(): void {
    this.server?.close();
    this.server?.closeAllConnections();
  }
}
