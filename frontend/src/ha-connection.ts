import { SignedOutError, UnreachableError, type HomeAssistantAuth } from "./ha-auth";
import type { HomeAssistantLike } from "./protocol";

const CONNECT_TIMEOUT_MS = 10_000;
/** A phone that slept can hold a dead socket: check it before trusting it. */
const IDLE_BEFORE_CHECK_MS = 30_000;
const CHECK_TIMEOUT_MS = 5_000;

/** An error answered by Home Assistant to one command. */
export class CommandError extends Error {
  constructor(
    public readonly code: string,
    message: string,
  ) {
    super(message);
  }
}

interface PendingCommand {
  resolve: (value: unknown) => void;
  reject: (error: Error) => void;
}

interface ServerMessage {
  id?: number;
  type: string;
  success?: boolean;
  result?: unknown;
  error?: { code: string; message: string };
}

export interface ConnectionEnvironment {
  url: string;
  createSocket: (url: string) => WebSocket;
  now: () => number;
  /** Shown by the screens when Home Assistant does not answer. */
  unreachableText: () => string;
}

export function webSocketUrl(origin: string): string {
  const url = new URL("/api/websocket", origin);
  url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
  return url.href;
}

/**
 * The connection of the standalone app, used by every screen in place of the
 * `hass` object of the panel. It opens on the first command and again when a
 * command needs it: nothing runs in the background. A command cut by a lost
 * connection fails; it is never sent twice, because it may have been applied.
 */
export class StandaloneConnection implements HomeAssistantLike {
  language?: string;
  signOut?: () => Promise<void>;
  onSignedOut?: () => void;

  private socket?: WebSocket;
  private opening?: Promise<WebSocket>;
  private readonly pending = new Map<number, PendingCommand>();
  private nextId = 1;
  private lastMessageAt = 0;
  private closed = false;

  constructor(
    private readonly auth: HomeAssistantAuth,
    private readonly env: ConnectionEnvironment,
  ) {}

  async callWS<T>(message: Record<string, unknown>): Promise<T> {
    try {
      const socket = await this.ready();
      return (await this.send(socket, message)) as T;
    } catch (error) {
      if (error instanceof SignedOutError) this.onSignedOut?.();
      if (error instanceof UnreachableError) error.message = this.env.unreachableText();
      throw error;
    }
  }

  fetchWithAuth(path: string, init?: RequestInit): Promise<Response> {
    return this.auth.fetchSigned(path, init);
  }

  close(): void {
    this.closed = true;
    this.drop(this.socket);
  }

  private ready(): Promise<WebSocket> {
    if (this.closed) return Promise.reject(new SignedOutError());
    if (
      this.socket !== undefined &&
      this.env.now() - this.lastMessageAt < IDLE_BEFORE_CHECK_MS
    ) {
      return Promise.resolve(this.socket);
    }
    this.opening ??= this.checkOrOpen().finally(() => {
      this.opening = undefined;
    });
    return this.opening;
  }

  private async checkOrOpen(): Promise<WebSocket> {
    const current = this.socket;
    if (current !== undefined) {
      const timer = setTimeout(() => this.drop(current), CHECK_TIMEOUT_MS);
      try {
        await this.send(current, { type: "ping" });
        return current;
      } catch {
        this.drop(current);
      } finally {
        clearTimeout(timer);
      }
    }
    try {
      return await this.open(await this.auth.accessToken());
    } catch (error) {
      if (!(error instanceof SignedOutError) || !this.auth.signedIn) throw error;
      // The access token was refused early: one renewal decides.
      this.auth.dropAccessToken();
      return this.open(await this.auth.accessToken());
    }
  }

  private open(token: string): Promise<WebSocket> {
    return new Promise((resolve, reject) => {
      const socket = this.env.createSocket(this.env.url);
      const fail = (error: Error) => {
        clearTimeout(timer);
        reject(error);
        this.drop(socket);
      };
      const timer = setTimeout(() => fail(new UnreachableError()), CONNECT_TIMEOUT_MS);
      socket.addEventListener("close", () => fail(new UnreachableError()));
      socket.addEventListener("message", (event: MessageEvent) => {
        const message = JSON.parse(String(event.data)) as ServerMessage;
        this.lastMessageAt = this.env.now();
        if (message.type === "auth_required") {
          socket.send(JSON.stringify({ type: "auth", access_token: token }));
        } else if (message.type === "auth_invalid") {
          fail(new SignedOutError());
        } else if (message.type === "auth_ok") {
          clearTimeout(timer);
          if (this.closed) return fail(new SignedOutError());
          this.socket = socket;
          resolve(socket);
        } else {
          this.settle(message);
        }
      });
    });
  }

  private send(socket: WebSocket, message: Record<string, unknown>): Promise<unknown> {
    return new Promise((resolve, reject) => {
      // Sending on a closing socket is silently ignored by browsers.
      if (socket.readyState !== 1) {
        this.drop(socket);
        reject(new UnreachableError());
        return;
      }
      const id = this.nextId++;
      this.pending.set(id, { resolve, reject });
      socket.send(JSON.stringify({ ...message, id }));
    });
  }

  private settle(message: ServerMessage): void {
    if (message.id === undefined) return;
    const command = this.pending.get(message.id);
    if (command === undefined) return;
    if (message.type === "pong" || (message.type === "result" && message.success === true)) {
      command.resolve(message.result);
    } else if (message.type === "result") {
      const { code = "unknown_error", message: text = "Unknown error" } = message.error ?? {};
      command.reject(new CommandError(code, text));
    } else {
      return;
    }
    this.pending.delete(message.id);
  }

  /** Forgets a socket. Only the current one carries commands. */
  private drop(socket: WebSocket | undefined): void {
    if (socket === undefined) return;
    if (socket === this.socket) {
      this.socket = undefined;
      const lost = [...this.pending.values()];
      this.pending.clear();
      for (const command of lost) command.reject(new UnreachableError());
    }
    socket.close();
  }
}
