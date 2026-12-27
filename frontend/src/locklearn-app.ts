import { LitElement, css, html, nothing } from "lit";
import { state } from "lit/decorators.js";

import { APP_STRINGS, type AppString } from "./app-strings";
import { watchForUpdates } from "./app-update";
import { applySchemePreference, readSchemePreference } from "./color-scheme";
import { HomeAssistantAuth, SignedOutError } from "./ha-auth";
import { CommandError, StandaloneConnection, webSocketUrl } from "./ha-connection";
import { languageFallback, type UiLanguage } from "./i18n";
import { APP_BASE } from "./router";
import { themeStyles } from "./theme";

type AppStatus = "loading" | "signed-out" | "unreachable" | "ready";

function browserStorage(name: "localStorage" | "sessionStorage"): Storage | undefined {
  try {
    return globalThis[name];
  } catch {
    return undefined;
  }
}

/**
 * Standalone entry point (ADR-0060): signs in to Home Assistant, then shows the
 * same panel as the Home Assistant sidebar.
 */
export class LockLearnApp extends LitElement {
  @state() private status: AppStatus = "loading";
  @state() private notice?: AppString;
  @state() private connection?: StandaloneConnection;
  @state() private activateUpdate?: () => void;

  private readonly auth = new HomeAssistantAuth({
    clientId: `${globalThis.location.origin}${APP_BASE}/`,
    fetch: globalThis.fetch.bind(globalThis),
    now: () => Date.now(),
    local: browserStorage("localStorage"),
    session: browserStorage("sessionStorage"),
  });

  static styles = css`
    ${themeStyles}
    :host {
      display: block;
      min-height: 100vh;
      color: var(--ll-text);
      background: var(--ll-ground);
      font: var(--ll-text-body) / 1.5 var(--ll-font-ui);
    }
    main {
      box-sizing: border-box;
      display: grid;
      place-items: center;
      min-height: 100vh;
      padding: var(--ll-space-5) var(--ll-space-4);
    }
    section {
      box-sizing: border-box;
      width: min(460px, 100%);
      padding: var(--ll-space-5);
      border-radius: var(--ll-radius-card);
      background: var(--ll-surface);
    }
    h1 {
      margin: 0 0 var(--ll-space-3);
      font-size: var(--ll-text-title);
      line-height: 1.2;
    }
    p {
      margin: 0 0 var(--ll-space-4);
      color: var(--ll-muted);
    }
    .notice {
      padding: var(--ll-space-3);
      border-radius: var(--ll-radius-control);
      color: var(--ll-text);
      background: var(--ll-raised);
    }
    label {
      display: flex;
      align-items: center;
      gap: var(--ll-space-3);
      min-height: 44px;
      font-weight: 600;
      cursor: pointer;
    }
    input {
      flex: none;
      width: 22px;
      height: 22px;
      margin: 0;
      accent-color: var(--ll-lamp-text);
    }
    #stay-help {
      font-size: var(--ll-text-small);
    }
    button {
      width: 100%;
      min-height: 52px;
      border: 0;
      border-radius: var(--ll-radius-control);
      color: var(--ll-on-lamp);
      background: var(--ll-lamp);
      font: inherit;
      font-weight: 700;
      cursor: pointer;
    }
    :focus-visible {
      outline: var(--ll-focus-width) solid var(--ll-lamp-text);
      outline-offset: 2px;
    }
  `;

  connectedCallback(): void {
    super.connectedCallback();
    applySchemePreference(this, readSchemePreference());
    globalThis.document.documentElement.lang = this.language();
    globalThis.addEventListener("pagehide", this.revokeTemporarySession);
    // Before the sign-in, so that the page is under this worker when it returns.
    watchForUpdates(`${APP_BASE}/service-worker`, `${APP_BASE}/`, (activate) => {
      this.activateUpdate = activate;
    }).catch(() => undefined);
    void this.start();
  }

  disconnectedCallback(): void {
    globalThis.removeEventListener("pagehide", this.revokeTemporarySession);
    super.disconnectedCallback();
  }

  /** Without "stay signed in", the session ends with the page. */
  private readonly revokeTemporarySession = (event: PageTransitionEvent): void => {
    const token = this.auth.temporaryRefreshToken;
    if (event.persisted || token === undefined) return;
    globalThis.navigator.sendBeacon?.("/auth/revoke", new URLSearchParams({ token }));
  };

  private language(): UiLanguage {
    return languageFallback(this.connection?.language ?? globalThis.navigator.language);
  }

  private t(key: AppString): string {
    return APP_STRINGS[this.language()][key];
  }

  private async start(): Promise<void> {
    this.status = "loading";
    const query = globalThis.location.search;
    // The code must not stay in the address, the history or a shared link.
    if (query !== "") {
      globalThis.history.replaceState({}, "", globalThis.location.pathname);
    }
    try {
      if ((await this.auth.completeSignIn(query)) === "refused") this.notice = "refused";
      if (!this.auth.signedIn) {
        this.status = "signed-out";
        return;
      }
      await this.connect();
    } catch (error) {
      if (error instanceof SignedOutError) this.showSignIn();
      else this.status = "unreachable";
    }
  }

  private async connect(): Promise<void> {
    const connection = new StandaloneConnection(this.auth, {
      url: webSocketUrl(globalThis.location.origin),
      createSocket: (url) => new WebSocket(url),
      now: () => Date.now(),
      unreachableText: () => this.t("unreachableTitle"),
    });
    try {
      connection.language = await userLanguage(connection);
      const panelUrl = globalThis.document.querySelector<HTMLMetaElement>(
        'meta[name="locklearn-panel"]',
      )?.content;
      if (!panelUrl) throw new Error("The entry page does not name the panel");
      await import(/* @vite-ignore */ panelUrl);
    } catch (error) {
      connection.close();
      throw error;
    }
    connection.onSignedOut = () => this.showSignIn("signedOut");
    connection.signOut = () => this.signOut();
    this.connection = connection;
    this.notice = undefined;
    globalThis.document.documentElement.lang = this.language();
    this.status = "ready";
  }

  private showSignIn(notice?: AppString): void {
    if (this.connection !== undefined) {
      this.connection.onSignedOut = undefined;
      this.connection.close();
      this.connection = undefined;
    }
    this.notice = notice ?? this.notice;
    this.status = "signed-out";
  }

  private async signOut(): Promise<void> {
    this.showSignIn("signedOut");
    if (!(await this.auth.signOut())) this.notice = "notRevoked";
    applySchemePreference(this, readSchemePreference());
  }

  private signIn(event: Event): void {
    event.preventDefault();
    const stay = this.renderRoot.querySelector<HTMLInputElement>("#stay")?.checked === true;
    try {
      globalThis.location.assign(this.auth.beginSignIn(stay));
    } catch {
      this.notice = "blocked";
    }
  }

  protected render() {
    if (this.status === "ready") {
      return html`<locklearn-panel
        .hass=${this.connection}
        .activateUpdate=${this.activateUpdate}
      ></locklearn-panel>`;
    }
    if (this.status === "loading") {
      return html`<main><p role="status">${this.t("loading")}</p></main>`;
    }
    if (this.status === "unreachable") {
      return html`<main>
        <section role="alert">
          <h1>${this.t("unreachableTitle")}</h1>
          <p>${this.t("unreachableBody")}</p>
          <button @click=${() => void this.start()}>${this.t("retry")}</button>
        </section>
      </main>`;
    }
    return html`<main>
      <section>
        <h1>${this.t("signInTitle")}</h1>
        ${this.notice === undefined
          ? nothing
          : html`<p class="notice" role="status">${this.t(this.notice)}</p>`}
        <p>${this.t("signInBody")}</p>
        <form @submit=${this.signIn}>
          <label>
            <input id="stay" type="checkbox" aria-describedby="stay-help" />${this.t("stay")}
          </label>
          <p id="stay-help">${this.t("stayHelp")}</p>
          <button type="submit">${this.t("signIn")}</button>
        </form>
      </section>
    </main>`;
  }
}

/** The language chosen in the Home Assistant profile, or the browser's. */
async function userLanguage(connection: StandaloneConnection): Promise<string | undefined> {
  try {
    const { value } = await connection.callWS<{ value: { language?: unknown } | null }>({
      type: "frontend/get_user_data",
      key: "language",
    });
    return typeof value?.language === "string" ? value.language : undefined;
  } catch (error) {
    if (error instanceof CommandError) return undefined;
    throw error;
  }
}

customElements.define("locklearn-app", LockLearnApp);
