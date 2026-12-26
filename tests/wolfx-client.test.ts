import type { AddressInfo } from "node:net";
import pino from "pino";
import { expect, it, vi } from "vitest";
import { WebSocketServer } from "ws";
import { WolfxClient } from "../src/sources/wolfx-client.js";
import { testConfig, wolfx } from "./fixtures.js";

it("asks for the latest warning on connecting and skips anything it does not understand", async () => {
  const server = new WebSocketServer({ port: 0 });
  await new Promise((resolve) => server.once("listening", resolve));
  const asked = vi.fn();
  server.on("connection", (socket) => {
    socket.on("message", (text) => {
      asked(String(text));
      socket.send(JSON.stringify({ type: "heartbeat", ver: 29 }));
      socket.send("not json");
      socket.send(JSON.stringify({ type: "jma_eew", EventID: "" }));
      socket.send(JSON.stringify({ ...wolfx(3), Magnitude: 4.1, MaxIntensity: "3" }));
    });
  });

  const onEew = vi.fn(async () => undefined);
  const url = `ws://127.0.0.1:${(server.address() as AddressInfo).port}`;
  const client = new WolfxClient(testConfig({ WOLFX_WS_URL: url }), pino({ enabled: false }));
  client.start({ onEew });
  await vi.waitFor(() => expect(onEew).toHaveBeenCalledTimes(1));
  expect(asked).toHaveBeenCalledWith("query_jmaeew");
  expect(onEew).toHaveBeenCalledWith(wolfx(3));
  expect(client.isConnected).toBe(true);
  client.stop();
  server.close();
});

it("stays off when no address is set", () => {
  const client = new WolfxClient(testConfig({ WOLFX_WS_URL: "" }), pino({ enabled: false }));
  client.start({ onEew: async () => undefined });
  expect(client.isConnected).toBe(false);
});
