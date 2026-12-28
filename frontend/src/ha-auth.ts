/**
 * Home Assistant sign-in for the standalone app (ADR-0060): the standard
 * authorization-code flow, with the address of the page as client identifier.
 * The access token never leaves memory. The refresh token is written to browser
 * storage only when the user asks to stay signed in on this device.
 */
const STORAGE_PREFIX = "locklearn:";
const REFRESH_TOKEN_KEY = `${STORAGE_PREFIX}refresh-token`;
const PENDING_KEY = `${STORAGE_PREFIX}sign-in`;
const PENDING_LIFETIME_MS = 10 * 60_000;
const EXPIRY_MARGIN_MS = 60_000;
const REQUEST_TIMEOUT_MS = 10_000;

/** Home Assistant refused the credentials: only a new sign-in can help. */
export class SignedOutError extends Error {
  constructor() {
    super("Signed out of Home Assistant");
  }
}

/** Home Assistant could not be reached: the credentials may still be good. */
export class UnreachableError extends Error {
  constructor() {
    super("Home Assistant cannot be reached");
  }
}

export type SignInResult = "none" | "signed-in" | "refused";

export interface AuthEnvironment {
  /** Address of the app page, on the Home Assistant origin. */
  clientId: string;
  fetch: typeof globalThis.fetch;
  now: () => number;
  /** `undefined` when the browser blocks storage. */
  local: Storage | undefined;
  session: Storage | undefined;
}

interface PendingSignIn {
  state: string;
  stay: boolean;
  startedAt: number;
}

interface TokenResponse {
  access_token: string;
  expires_in: number;
  refresh_token?: string;
}

function randomState(): string {
  // `randomUUID` does not exist on a plain HTTP address; this does.
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}

function parsePending(raw: string | null | undefined): PendingSignIn | undefined {
  try {
    const value = JSON.parse(raw ?? "") as Partial<PendingSignIn>;
    if (typeof value.state === "string" && typeof value.startedAt === "number") {
      return { state: value.state, stay: value.stay === true, startedAt: value.startedAt };
    }
  } catch {
    // Missing or damaged: treated as no sign-in in progress.
  }
  return undefined;
}

export class HomeAssistantAuth {
  private refreshToken: string | undefined;
  private access: { token: string; expiresAt: number } | undefined;
  private refreshing: Promise<string> | undefined;
  private persisted = false;

  constructor(private readonly env: AuthEnvironment) {
    try {
      this.refreshToken = env.local?.getItem(REFRESH_TOKEN_KEY) ?? undefined;
    } catch {
      this.refreshToken = undefined;
    }
    this.persisted = this.refreshToken !== undefined;
  }

  get signedIn(): boolean {
    return this.refreshToken !== undefined;
  }

  /** Prepares a sign-in and returns the Home Assistant address to go to. */
  beginSignIn(stay: boolean): string {
    const pending: PendingSignIn = { state: randomState(), stay, startedAt: this.env.now() };
    // Without session storage the answer could not be tied to this request.
    if (this.env.session === undefined) throw new Error("Browser storage is blocked");
    this.env.session.setItem(PENDING_KEY, JSON.stringify(pending));
    const query = new URLSearchParams({
      response_type: "code",
      client_id: this.env.clientId,
      redirect_uri: this.env.clientId,
      state: pending.state,
    });
    return `${new URL("/auth/authorize", this.env.clientId).href}?${query}`;
  }

  /** Handles the return from Home Assistant; `query` is the query of the page. */
  async completeSignIn(query: string): Promise<SignInResult> {
    const parameters = new URLSearchParams(query);
    const code = parameters.get("code");
    if (code === null) return "none";
    const pending = parsePending(this.env.session?.getItem(PENDING_KEY));
    this.env.session?.removeItem(PENDING_KEY);
    if (
      pending === undefined ||
      parameters.get("state") !== pending.state ||
      this.env.now() - pending.startedAt > PENDING_LIFETIME_MS
    ) {
      return "refused";
    }
    let response: TokenResponse;
    try {
      response = await this.requestToken({ grant_type: "authorization_code", code });
    } catch (error) {
      if (error instanceof SignedOutError) return "refused";
      throw error;
    }
    if (typeof response.refresh_token !== "string") return "refused";
    this.refreshToken = response.refresh_token;
    this.keepAccess(response);
    this.persisted = false;
    if (pending.stay) {
      try {
        this.env.local?.setItem(REFRESH_TOKEN_KEY, response.refresh_token);
        this.persisted = this.env.local !== undefined;
      } catch {
        // Storage is full or blocked: the sign-in lasts as long as the page.
      }
    }
    return "signed-in";
  }

  /** A valid access token. Calls made at the same time share one renewal. */
  accessToken(): Promise<string> {
    if (this.access !== undefined && this.env.now() < this.access.expiresAt) {
      return Promise.resolve(this.access.token);
    }
    this.refreshing ??= this.renew().finally(() => {
      this.refreshing = undefined;
    });
    return this.refreshing;
  }

  /** One HTTP request to Home Assistant, for files: everything else is a command. */
  async fetchSigned(path: string, init: RequestInit = {}): Promise<Response> {
    const headers = new Headers(init.headers);
    headers.set("Authorization", `Bearer ${await this.accessToken()}`);
    return this.env.fetch(path, { ...init, headers });
  }

  /** Home Assistant refused this access token before its time. */
  dropAccessToken(): void {
    this.access = undefined;
  }

  /**
   * Revokes the session at Home Assistant and clears what LockLearn keeps in
   * this browser. `false`: this device is clean but Home Assistant did not
   * confirm, so the session may still be listed in the user's HA profile.
   */
  async signOut(): Promise<boolean> {
    const token = this.refreshToken;
    this.forget();
    if (token === undefined) return true;
    try {
      const response = await this.post("/auth/revoke", { token });
      return response.ok;
    } catch {
      return false;
    }
  }

  /** The refresh token when it only lives in this page, for a last-moment revocation. */
  get temporaryRefreshToken(): string | undefined {
    return this.persisted ? undefined : this.refreshToken;
  }

  private forget(): void {
    this.refreshToken = undefined;
    this.access = undefined;
    this.persisted = false;
    for (const storage of [this.env.local, this.env.session]) {
      if (storage === undefined) continue;
      const keys = Array.from({ length: storage.length }, (_value, index) => storage.key(index));
      for (const key of keys) if (key?.startsWith(STORAGE_PREFIX)) storage.removeItem(key);
    }
  }

  private async renew(): Promise<string> {
    const token = this.refreshToken;
    if (token === undefined) throw new SignedOutError();
    try {
      const response = await this.requestToken({ grant_type: "refresh_token", refresh_token: token });
      // Signed out while the request was in flight.
      if (this.refreshToken !== token) throw new SignedOutError();
      this.keepAccess(response);
      return response.access_token;
    } catch (error) {
      if (error instanceof SignedOutError && this.refreshToken === token) this.forget();
      throw error;
    }
  }

  private keepAccess(response: TokenResponse): void {
    this.access = {
      token: response.access_token,
      expiresAt: this.env.now() + response.expires_in * 1000 - EXPIRY_MARGIN_MS,
    };
  }

  private async requestToken(fields: Record<string, string>): Promise<TokenResponse> {
    const response = await this.post("/auth/token", { ...fields, client_id: this.env.clientId });
    // 400: unknown or expired grant. 401 and 403: the user is not allowed.
    if ([400, 401, 403].includes(response.status)) throw new SignedOutError();
    if (!response.ok) throw new UnreachableError();
    try {
      const body = (await response.json()) as TokenResponse;
      if (typeof body.access_token === "string" && typeof body.expires_in === "number") return body;
    } catch {
      // A proxy answered with a page of its own.
    }
    throw new UnreachableError();
  }

  private async post(path: string, fields: Record<string, string>): Promise<Response> {
    try {
      return await this.env.fetch(new URL(path, this.env.clientId).href, {
        method: "POST",
        // Sent as a form: the token stays out of the address and of access logs.
        body: new URLSearchParams(fields),
        credentials: "omit",
        cache: "no-store",
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
    } catch {
      throw new UnreachableError();
    }
  }
}
