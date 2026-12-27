import { beforeEach, describe, expect, it, vi } from "vitest";

import { HomeAssistantAuth, SignedOutError, UnreachableError } from "./ha-auth";

class MemoryStorage implements Storage {
  private readonly values = new Map<string, string>();
  get length() { return this.values.size; }
  clear() { this.values.clear(); }
  getItem(key: string) { return this.values.get(key) ?? null; }
  key(index: number) { return [...this.values.keys()][index] ?? null; }
  removeItem(key: string) { this.values.delete(key); }
  setItem(key: string, value: string) { this.values.set(key, value); }
}

const CLIENT = "http://ha.local:8123/locklearn_app/";
let now: number;
let local: MemoryStorage;
let session: MemoryStorage;
let respond: (path: string, form: URLSearchParams) => Response | Promise<Response>;
const fetchMock = vi.fn(async (url: RequestInfo | URL, init?: RequestInit) =>
  respond(new URL(String(url)).pathname, init?.body as URLSearchParams),
);

const token = (extra: object = {}) =>
  Response.json({ access_token: "access", refresh_token: "refresh", expires_in: 1800, ...extra });
const create = () =>
  new HomeAssistantAuth({ clientId: CLIENT, fetch: fetchMock, now: () => now, local, session });

async function signIn(auth: HomeAssistantAuth, stay: boolean) {
  const state = new URL(auth.beginSignIn(stay)).searchParams.get("state");
  return auth.completeSignIn(`?code=abc&state=${state}`);
}

beforeEach(() => {
  now = 1_000_000;
  local = new MemoryStorage();
  session = new MemoryStorage();
  respond = () => token();
  fetchMock.mockClear();
});

describe("HomeAssistantAuth", () => {
  it("asks Home Assistant with the page address as client", () => {
    const url = new URL(create().beginSignIn(false));
    expect(url.origin + url.pathname).toBe("http://ha.local:8123/auth/authorize");
    expect(url.searchParams.get("client_id")).toBe(CLIENT);
    expect(url.searchParams.get("redirect_uri")).toBe(CLIENT);
    expect(url.searchParams.get("state")).toMatch(/^[0-9a-f]{32}$/);
  });

  it("writes nothing durable unless the user stays signed in", async () => {
    const auth = create();
    expect(await signIn(auth, false)).toBe("signed-in");
    expect(local.length).toBe(0);
    expect(auth.temporaryRefreshToken).toBe("refresh");
    expect(create().signedIn).toBe(false);
  });

  it("keeps only the refresh token when the user stays signed in", async () => {
    const auth = create();
    await signIn(auth, true);
    expect(local.length).toBe(1);
    expect(local.getItem("locklearn:refresh-token")).toBe("refresh");
    expect(auth.temporaryRefreshToken).toBeUndefined();
    expect(create().signedIn).toBe(true);
  });

  it("refuses a return with another state, without one, or too late", async () => {
    const auth = create();
    auth.beginSignIn(true);
    expect(await auth.completeSignIn("?code=abc&state=forged")).toBe("refused");
    expect(await auth.completeSignIn("?code=abc")).toBe("refused");
    const state = new URL(auth.beginSignIn(true)).searchParams.get("state");
    now += 11 * 60_000;
    expect(await auth.completeSignIn(`?code=abc&state=${state}`)).toBe("refused");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("uses a state once", async () => {
    const auth = create();
    const state = new URL(auth.beginSignIn(true)).searchParams.get("state");
    await auth.completeSignIn(`?code=abc&state=${state}`);
    expect(await auth.completeSignIn(`?code=abc&state=${state}`)).toBe("refused");
  });

  it("renews before expiry, once for simultaneous calls", async () => {
    const auth = create();
    await signIn(auth, true);
    fetchMock.mockClear();
    await auth.accessToken();
    expect(fetchMock).not.toHaveBeenCalled();
    now += 29 * 60_000 + 1;
    respond = (_path, form) => {
      expect(form.get("grant_type")).toBe("refresh_token");
      return token({ access_token: "next", refresh_token: undefined });
    };
    expect(await Promise.all([auth.accessToken(), auth.accessToken()])).toEqual(["next", "next"]);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("forgets a revoked session but keeps it when the network fails", async () => {
    local.setItem("locklearn:refresh-token", "refresh");
    const auth = create();
    respond = () => { throw new TypeError("network"); };
    await expect(auth.accessToken()).rejects.toBeInstanceOf(UnreachableError);
    respond = () => new Response("", { status: 502 });
    await expect(auth.accessToken()).rejects.toBeInstanceOf(UnreachableError);
    respond = () => new Response("<html>", { status: 200 });
    await expect(auth.accessToken()).rejects.toBeInstanceOf(UnreachableError);
    expect(auth.signedIn).toBe(true);
    respond = () => new Response("{}", { status: 400 });
    await expect(auth.accessToken()).rejects.toBeInstanceOf(SignedOutError);
    expect(auth.signedIn).toBe(false);
    expect(local.length).toBe(0);
  });

  it("clears every LockLearn key at sign-out, even without network, and nothing else", async () => {
    local.setItem("hassTokens", "other");
    local.setItem("locklearn:color-scheme", "dark");
    const auth = create();
    await signIn(auth, true);
    respond = () => { throw new TypeError("network"); };
    expect(await auth.signOut()).toBe(false);
    expect([local.length, local.getItem("hassTokens")]).toEqual([1, "other"]);
    expect(auth.signedIn).toBe(false);
  });

  it("does not come back to life when a renewal ends after the sign-out", async () => {
    local.setItem("locklearn:refresh-token", "refresh");
    const auth = create();
    let release = () => {};
    respond = (path) =>
      path === "/auth/revoke"
        ? new Response("")
        : new Promise((resolve) => (release = () => resolve(token())));
    const renewal = auth.accessToken();
    expect(await auth.signOut()).toBe(true);
    release();
    await expect(renewal).rejects.toBeInstanceOf(SignedOutError);
    await expect(auth.accessToken()).rejects.toBeInstanceOf(SignedOutError);
  });
});
