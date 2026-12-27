import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { SignedOutError, UnreachableError, type HomeAssistantAuth } from "./ha-auth";
import { StandaloneConnection, webSocketUrl } from "./ha-connection";

type Sent = Record<string, unknown> & { id: number; type: string };

class FakeSocket extends EventTarget {
  readyState = 1;
  sent: Sent[] = [];
  answer = (_message: Sent): unknown => undefined;
  send(raw: string) {
    const message = JSON.parse(raw) as Sent;
    this.sent.push(message);
    const reply = this.answer(message);
    if (reply !== undefined) queueMicrotask(() => this.receive(reply));
  }
  receive(value: unknown) {
    this.dispatchEvent(new MessageEvent("message", { data: JSON.stringify(value) }));
  }
  close() {
    if (this.readyState === 3) return;
    this.readyState = 3;
    this.dispatchEvent(new Event("close"));
  }
}

let now: number;
let sockets: FakeSocket[];
let authReply: () => unknown;
let commandReply: (message: Sent) => unknown;
const auth = {
  signedIn: true,
  accessToken: vi.fn(async () => "access"),
  dropAccessToken: vi.fn(),
};

function create() {
  return new StandaloneConnection(auth as unknown as HomeAssistantAuth, {
    url: "ws://ha.local/api/websocket",
    now: () => now,
    unreachableText: () => "No answer",
    createSocket: () => {
      const socket = new FakeSocket();
      socket.answer = (message) => (message.type === "auth" ? authReply() : commandReply(message));
      sockets.push(socket);
      queueMicrotask(() => socket.receive({ type: "auth_required" }));
      return socket as unknown as WebSocket;
    },
  });
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.clearAllMocks();
  now = 0;
  sockets = [];
  authReply = () => ({ type: "auth_ok" });
  commandReply = ({ id, type }) =>
    type === "ping" ? { id, type: "pong" } : { id, type: "result", success: true, result: type };
});
afterEach(() => vi.useRealTimers());

describe("StandaloneConnection", () => {
  it("follows the security of the page address", () => {
    expect(webSocketUrl("https://ha.example")).toBe("wss://ha.example/api/websocket");
    expect(webSocketUrl("http://ha.local:8123")).toBe("ws://ha.local:8123/api/websocket");
  });

  it("opens one socket for simultaneous commands and matches the answers", async () => {
    const connection = create();
    expect(await Promise.all([connection.callWS({ type: "a" }), connection.callWS({ type: "b" })]))
      .toEqual(["a", "b"]);
    expect(sockets).toHaveLength(1);
    expect(sockets[0].sent[0]).toEqual({ type: "auth", access_token: "access" });
  });

  it("gives the code and text of a refused command", async () => {
    commandReply = ({ id }) => ({
      id, type: "result", success: false, error: { code: "forbidden", message: "No access" },
    });
    await expect(create().callWS({ type: "a" })).rejects.toMatchObject({
      code: "forbidden", message: "No access",
    });
  });

  it("fails a command cut by a lost connection and never sends it again", async () => {
    const connection = create();
    await connection.callWS({ type: "a" });
    commandReply = () => undefined;
    const lost = connection.callWS({ type: "answer" });
    const failure = expect(lost).rejects.toMatchObject({ message: "No answer" });
    await vi.advanceTimersByTimeAsync(0);
    sockets[0].close();
    await failure;
    commandReply = ({ id }) => ({ id, type: "result", success: true, result: "ok" });
    expect(await connection.callWS({ type: "b" })).toBe("ok");
    expect(sockets).toHaveLength(2);
    expect(sockets[1].sent.map(({ type }) => type)).toEqual(["auth", "b"]);
  });

  it("checks a socket left idle and replaces it when it is dead", async () => {
    const connection = create();
    await connection.callWS({ type: "a" });
    now += 60_000;
    await connection.callWS({ type: "b" });
    expect(sockets[0].sent.map(({ type }) => type)).toEqual(["auth", "a", "ping", "b"]);

    now += 60_000;
    sockets[0].answer = () => undefined;
    const next = connection.callWS({ type: "c" });
    await vi.advanceTimersByTimeAsync(5_000);
    expect(await next).toBe("c");
    expect(sockets).toHaveLength(2);
  });

  it("renews an access token refused early, once", async () => {
    let refusals = 1;
    authReply = () => (refusals-- > 0 ? { type: "auth_invalid" } : { type: "auth_ok" });
    expect(await create().callWS({ type: "a" })).toBe("a");
    expect(auth.dropAccessToken).toHaveBeenCalledTimes(1);
  });

  it("reports the end of the session", async () => {
    authReply = () => ({ type: "auth_invalid" });
    const connection = create();
    connection.onSignedOut = vi.fn();
    await expect(connection.callWS({ type: "a" })).rejects.toBeInstanceOf(SignedOutError);
    expect(connection.onSignedOut).toHaveBeenCalledTimes(1);
  });

  it("gives up when Home Assistant does not answer", async () => {
    authReply = () => undefined;
    const failure = expect(create().callWS({ type: "a" })).rejects.toBeInstanceOf(UnreachableError);
    await vi.advanceTimersByTimeAsync(10_000);
    await failure;
    expect(sockets[0].readyState).toBe(3);
  });

  it("stays closed after sign-out", async () => {
    const connection = create();
    await connection.callWS({ type: "a" });
    connection.close();
    await expect(connection.callWS({ type: "b" })).rejects.toBeInstanceOf(SignedOutError);
    expect(sockets).toHaveLength(1);
  });
});
