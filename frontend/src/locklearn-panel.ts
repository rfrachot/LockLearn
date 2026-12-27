import { LitElement, css, html, nothing } from "lit";
import { property, state } from "lit/decorators.js";

import { interactiveAccessibilityStyles } from "./content-renderer";
import { languageFallback, translate, type UiLanguage } from "./i18n";
import "./learn-view";
import "./quiz-view";
import "./exam-view";
import "./management-view";
import "./dataset-view";
import "./stats-view";
import "./orientation-view";
import { canInviteToOrientation, wordingKey } from "./orientation-model";
import type { LockLearnManagementView, ManagementRoute } from "./management-view";
import {
  REVIEW_MODES,
  isRouteVisible,
  managementNavigation,
  primaryNavigation,
  primaryRouteOf,
  type NavigationItem,
} from "./navigation";
import {
  SCHEME_PREFERENCES,
  applySchemePreference,
  parseSchemePreference,
  readSchemePreference,
  saveSchemePreference,
} from "./color-scheme";
import "./design-system";
import { installFonts } from "./fonts";
import { needsHaMenuButton, toggleHaMenu } from "./ha-menu";
import { ICONS } from "./icons";
import { VEILLEUSE_LIGHT, themeStyles } from "./theme";
import { defaultProfileId, groupProfiles } from "./profile-switcher";
import {
  bootstrap,
  FRONTEND_PROTOCOL_VERSION,
  getDashboard,
  listVisibleProfiles,
  ProtocolMismatchError,
  type BootstrapResponse,
  type DashboardResponse,
  type HomeAssistantLike,
  type SessionState,
  type VisibleProfile,
} from "./protocol";
import {
  registrationDecision,
  type LockLearnElementConstructor,
} from "./registration";
import { shouldStartInitialLoad } from "./panel-lifecycle";
import {
  navigateToRoute,
  parseRoute,
  routePath,
  type RouteName,
} from "./router";

type ShellStatus = "loading" | "ready" | "error" | "protocol-mismatch";
type PendingNavigation =
  | { kind: "route"; route: RouteName }
  | { kind: "profile"; profileId: string };

const WIDE_LAYOUT_PX = 960;
const HARD_RELOAD_OVERLAY_ID = "locklearn-hard-reload-required";

async function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  let timer: ReturnType<typeof globalThis.setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<T>((_resolve, reject) => {
        timer = globalThis.setTimeout(
          () => reject(new Error("LockLearn initial load timed out")),
          timeoutMs,
        );
      }),
    ]);
  } finally {
    if (timer !== undefined) globalThis.clearTimeout(timer);
  }
}

export class LockLearnPanel extends LitElement {
  static readonly locklearnFrontendProtocol = FRONTEND_PROTOCOL_VERSION;

  @property({ attribute: false }) hass?: HomeAssistantLike;

  @state() private status: ShellStatus = "loading";
  // Home Assistant assigns its own `route` object to custom panels. Keep the
  // shell's selected route under a distinct name so HA cannot overwrite it.
  @state() private activeRoute: RouteName = parseRoute(
    globalThis.location?.pathname ?? "/locklearn",
  );
  @state() private bootstrapState?: BootstrapResponse;
  @state() private profiles: VisibleProfile[] = [];
  @state() private selectedProfileId: string | null = null;
  @state() private dashboard?: DashboardResponse;
  @state() private dashboardLoading = false;
  @state() private dashboardError = "";
  @state() private errorMessage = "";
  @state() private handoffSession?: SessionState;
  @state() private managementDirty = false;
  @state() private pendingNavigation?: PendingNavigation;
  @state() private navigationSaving = false;
  @state() private loadFailures = 0;
  @state() private diagnosticNotice = "";
  /** Set by Home Assistant when its sidebar does not fit. */
  @property({ type: Boolean }) narrow = false;
  @state() private wide = false;
  @state() private manageOpen = false;
  @state() private levelTest = false;
  @state() private schemePreference = readSchemePreference();
  @state() private online = globalThis.navigator?.onLine ?? true;

  private loadGeneration = 0;
  private dashboardGeneration = 0;
  private initialLoadStarted = false;
  // The panel width, not the window width: the Home Assistant sidebar takes room.
  private readonly sizeObserver =
    typeof ResizeObserver === "undefined"
      ? undefined
      : new ResizeObserver(([entry]) => {
          this.wide = entry.contentRect.width >= WIDE_LAYOUT_PX;
        });

  static styles = css`
    ${themeStyles}
    ${interactiveAccessibilityStyles}
    :host {
      display: block;
      min-height: 100%;
      box-sizing: border-box;
      color: var(--ll-text);
      background: var(--ll-ground);
      font-family: var(--ll-font-ui);
    }

    .shell {
      min-height: 100vh;
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      grid-template-rows: auto 1fr;
    }

    .shell.narrow {
      --ll-bottom-inset: calc(61px + max(8px, env(safe-area-inset-bottom)));
      grid-template-rows: auto 1fr auto;
    }

    header {
      position: sticky;
      top: 0;
      z-index: 1;
      display: flex;
      align-items: center;
      gap: var(--ll-space-3);
      min-height: 64px;
      padding: 0 var(--ll-space-5);
      border-bottom: 1px solid var(--ll-line);
      background: var(--ll-surface);
    }

    .narrow header {
      min-height: 56px;
      padding: 0 var(--ll-space-3);
    }

    .brand {
      font: 700 1.15rem/1.2 var(--ll-font-display);
      white-space: nowrap;
    }

    header ll-nav {
      align-self: flex-start;
      margin-inline: auto;
    }

    .narrow > ll-nav {
      position: sticky;
      bottom: 0;
      z-index: 1;
    }

    .profile-select {
      flex: 0 1 220px;
      min-width: 0;
      margin-inline-end: auto;
    }

    header ll-nav ~ .profile-select {
      margin-inline-end: 0;
    }

    select {
      min-height: 44px;
      padding: 7px 28px 7px 12px;
      border: 1px solid var(--ll-edge);
      border-radius: var(--ll-radius-control);
      color: var(--ll-text);
      background: var(--ll-raised);
      font: inherit;
    }

    .bar-button {
      display: inline-flex;
      flex: none;
      align-items: center;
      justify-content: center;
      gap: var(--ll-space-2);
      min-width: 44px;
      min-height: 44px;
      padding: 0 10px;
      border: 0;
      border-radius: var(--ll-radius-control);
      color: var(--ll-muted);
      background: transparent;
      cursor: pointer;
    }

    .bar-button:hover {
      color: var(--ll-text);
      background: var(--ll-raised);
    }

    .manage-list {
      display: grid;
      gap: var(--ll-space-1);
      margin: var(--ll-space-4) 0;
      padding: 0;
      list-style: none;
    }

    .manage-list button {
      width: 100%;
      min-height: 52px;
      padding: 0 var(--ll-space-4);
      border: 1px solid transparent;
      border-radius: var(--ll-radius-control);
      color: var(--ll-text);
      background: transparent;
      text-align: start;
      cursor: pointer;
    }

    .manage-list button:hover {
      background: var(--ll-raised);
    }

    .manage-list button[aria-current] {
      border-color: var(--ll-edge);
      background: var(--ll-raised);
      color: var(--ll-lamp-text);
      font-weight: 700;
    }

    .scheme-choice {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--ll-space-4);
      padding: var(--ll-space-4) var(--ll-space-4) 0;
      border-top: 1px solid var(--ll-line);
    }

    .review-modes {
      display: flex;
      gap: var(--ll-space-2);
      margin-bottom: var(--ll-space-4);
    }

    .review-modes button {
      min-height: 44px;
      padding: 0 var(--ll-space-4);
      border: 1px solid var(--ll-edge);
      border-radius: var(--ll-radius-pill);
      color: var(--ll-muted);
      background: transparent;
      cursor: pointer;
    }

    .review-modes button[aria-current] {
      color: var(--ll-lamp-text);
      background: var(--ll-raised);
      font-weight: 700;
    }

    .play-actions {
      display: flex;
      flex-wrap: wrap;
      gap: var(--ll-space-3);
    }

    button {
      font: inherit;
    }

    .primary-button {
      border: 0;
      border-radius: 8px;
      cursor: pointer;
    }

    main {
      width: min(1100px, calc(100% - 32px));
      margin: 0 auto;
      padding: 28px 0 48px;
      box-sizing: border-box;
    }

    .state-card,
    .page {
      padding: 24px;
      border-radius: 12px;
      background: var(--ll-surface);
      box-shadow: none;
    }

    .state-card {
      max-width: 680px;
      margin: 48px auto 0;
    }

    .guard-backdrop {
      position: fixed;
      inset: 0;
      z-index: 1000;
      display: grid;
      place-items: center;
      padding: 20px;
      background: var(--ll-scrim);
    }

    .guard-dialog {
      width: min(520px, 100%);
      padding: 20px;
      border-radius: 14px;
      background: var(--ll-surface);
      color: var(--ll-text);
      box-shadow: var(--ll-shadow);
    }

    .guard-dialog h2 { margin-top: 0; }

    .connection-banner {
      position: sticky;
      top: 56px;
      z-index: 2;
      padding: 8px 16px;
      text-align: center;
      background: var(--ll-ko-bg);
      color: var(--ll-text);
    }
    .guard-actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 18px; }
    .guard-actions button { min-height: 44px; padding: 9px 12px; }

    .home-header {
      display: flex;
      align-items: end;
      justify-content: space-between;
      gap: 16px;
      margin-bottom: 18px;
    }

    .invite {
      margin-bottom: 18px;
    }

    .invite h2 {
      margin: 0;
    }

    .home-header h1 {
      margin: 0;
    }

    .track-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 16px;
    }

    .track-card {
      padding: 20px;
      border: 1px solid var(--ll-line);
      border-radius: 12px;
      background: var(--ll-surface);
      box-shadow: none;
    }

    .track-card h2 {
      margin: 0;
      font-size: 1.15rem;
    }

    .track-languages {
      margin-top: 4px;
      color: var(--ll-muted);
      font-size: 0.85rem;
    }

    .metrics {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 12px;
      margin-top: 18px;
    }

    .metric {
      min-width: 0;
      padding: 12px;
      border-radius: 10px;
      background: var(--ll-raised);
    }

    .metric-label {
      color: var(--ll-muted);
      font-size: 0.78rem;
    }

    .metric-value {
      margin-top: 4px;
      font-weight: 650;
      line-height: 1.25;
    }

    .metric-detail {
      margin-top: 4px;
      color: var(--ll-muted);
      font-size: 0.78rem;
      line-height: 1.3;
    }

    .state-card h1,
    .page h1 {
      margin-top: 0;
    }

    .state-card p,
    .page p {
      color: var(--ll-muted);
      line-height: 1.5;
    }

    .primary-button {
      margin-top: 8px;
      padding: 10px 14px;
      color: var(--ll-on-lamp);
      background: var(--ll-lamp);
    }

    .meta {
      margin-top: 18px;
      font-size: 0.85rem;
      color: var(--ll-muted);
    }

    .narrow main {
      width: min(100% - 24px, 1100px);
      padding-top: 18px;
    }
  `;

  connectedCallback(): void {
    super.connectedCallback();
    installFonts();
    this.wide = this.getBoundingClientRect().width >= WIDE_LAYOUT_PX;
    this.sizeObserver?.observe(this);
    applySchemePreference(this, this.schemePreference);
    globalThis.addEventListener?.("popstate", this.handlePopState);
    globalThis.addEventListener?.("beforeunload", this.handleBeforeUnload);
    globalThis.addEventListener?.("online", this.handleConnectivity);
    globalThis.addEventListener?.("offline", this.handleConnectivity);
  }

  disconnectedCallback(): void {
    globalThis.removeEventListener?.("popstate", this.handlePopState);
    globalThis.removeEventListener?.("beforeunload", this.handleBeforeUnload);
    globalThis.removeEventListener?.("online", this.handleConnectivity);
    globalThis.removeEventListener?.("offline", this.handleConnectivity);
    this.sizeObserver?.disconnect();
    super.disconnectedCallback();
  }

  protected updated(changed: Map<PropertyKey, unknown>): void {
    if (
      shouldStartInitialLoad(
        this.initialLoadStarted,
        changed.has("hass"),
        this.hass !== undefined,
      )
    ) {
      this.initialLoadStarted = true;
      void this.load();
    }
  }

  private readonly handlePopState = (): void => {
    const parsed = parseRoute(globalThis.location?.pathname ?? "/locklearn");
    const next = isRouteVisible(parsed, this.profiles) ? parsed : "home";
    if (this.managementDirty && next !== this.activeRoute) {
      this.pendingNavigation = { kind: "route", route: next };
      globalThis.history?.replaceState({}, "", routePath(this.activeRoute));
      this.requestUpdate();
      return;
    }
    this.levelTest = false;
    this.activeRoute = next;
  };

  private readonly handleBeforeUnload = (event: BeforeUnloadEvent): void => {
    if (!this.managementDirty) return;
    event.preventDefault();
    event.returnValue = "";
  };

  private readonly selectScheme = (event: Event): void => {
    this.schemePreference = parseSchemePreference((event.target as HTMLSelectElement).value);
    saveSchemePreference(this.schemePreference);
    applySchemePreference(this, this.schemePreference);
  };

  private readonly handleConnectivity = (): void => {
    this.online = globalThis.navigator?.onLine ?? true;
  };

  private locale(): UiLanguage {
    const locale =
      this.hass?.locale?.language ??
      this.hass?.language ??
      globalThis.navigator?.language ??
      "en";
    return languageFallback(locale);
  }

  private t(key: Parameters<typeof translate>[1]): string {
    return translate(this.locale(), key);
  }

  private async load(): Promise<void> {
    if (this.hass === undefined) return;
    const generation = ++this.loadGeneration;
    this.status = "loading";
    this.errorMessage = "";

    try {
      const { bootstrapState, profiles } = await withTimeout((async () => {
        const bootstrapState = await bootstrap(this.hass!);
        const profiles = await listVisibleProfiles(this.hass!);
        return { bootstrapState, profiles };
      })(), 10_000);
      if (generation !== this.loadGeneration) return;

      this.bootstrapState = bootstrapState;
      this.profiles = profiles;
      this.selectedProfileId = defaultProfileId(profiles, bootstrapState);
      const requested = parseRoute(globalThis.location?.pathname ?? bootstrapState.panel_path);
      this.activeRoute = isRouteVisible(requested, profiles) ? requested : "home";
      this.status = "ready";
      this.loadFailures = 0;
      this.diagnosticNotice = "";
      void this.loadDashboard();
    } catch (error) {
      if (generation !== this.loadGeneration) return;
      if (error instanceof ProtocolMismatchError) {
        this.bootstrapState = {
          frontend_protocol: error.backendProtocol,
          backend_version: error.backendVersion,
          panel_path: "/locklearn",
          authenticated_user_id: "",
          is_admin: false,
          personal_profile: null,
        };
        this.status = "protocol-mismatch";
        return;
      }
      this.errorMessage = error instanceof Error ? error.message : String(error);
      this.loadFailures += 1;
      this.status = "error";
    }
  }

  private selectRoute(route: RouteName): void {
    if (!isRouteVisible(route, this.profiles) || route === this.activeRoute) return;
    if (this.managementDirty) {
      this.pendingNavigation = { kind: "route", route };
      return;
    }
    this.applyNavigation({ kind: "route", route });
  }

  private selectProfile(event: Event): void {
    const target = event.currentTarget;
    if (!(target instanceof HTMLSelectElement)) return;
    const profileId = target.value;
    if (
      !this.profiles.some((profile) => profile.profile_id === profileId) ||
      profileId === this.selectedProfileId
    ) {
      return;
    }
    if (this.managementDirty) {
      this.pendingNavigation = { kind: "profile", profileId };
      this.requestUpdate();
      return;
    }
    this.applyNavigation({ kind: "profile", profileId });
  }

  private applyNavigation(pending: PendingNavigation): void {
    this.levelTest = false;
    if (pending.kind === "route") {
      this.activeRoute = pending.route;
      navigateToRoute(pending.route);
      return;
    }
    this.selectedProfileId = pending.profileId;
    this.handoffSession = undefined;
    void this.loadDashboard();
  }

  private readonly openLevelTest = (): void => {
    this.selectRoute("learn");
    this.levelTest = true;
  };

  private inviteKey(profileId: string): string {
    return `locklearn:orientation-invite:${profileId}`;
  }

  private dismissInvite(profileId: string): void {
    try {
      globalThis.localStorage?.setItem(this.inviteKey(profileId), "later");
    } catch {
      // Private browsing: the invitation simply comes back next time.
    }
    this.requestUpdate();
  }

  private isInviteDismissed(profileId: string): boolean {
    try {
      return globalThis.localStorage?.getItem(this.inviteKey(profileId)) === "later";
    } catch {
      return false;
    }
  }

  /** An invitation, never a forced questionnaire (ADR-0062). */
  private renderOrientationInvite() {
    const profile = this.profiles.find((item) => item.profile_id === this.selectedProfileId);
    if (
      profile === undefined ||
      !canInviteToOrientation(profile) ||
      this.isInviteDismissed(profile.profile_id)
    ) {
      return nothing;
    }
    const child = profile.preset === "child";
    return html`<ll-card lit class="invite">
      <h2>${this.t(wordingKey("orientation.inviteTitle", child))}</h2>
      <p>${this.t(wordingKey("orientation.intro", child))}</p>
      <div class="play-actions">
        <ll-button variant="primary" @click=${() => this.selectRoute("learning")}>
          ${this.t("orientation.start")}
        </ll-button>
        <ll-button variant="quiet" @click=${() => this.dismissInvite(profile.profile_id)}>
          ${this.t("orientation.notNow")}
        </ll-button>
      </div>
    </ll-card>`;
  }

  private handleManagementDirty(event: CustomEvent<{ dirty: boolean }>): void {
    this.managementDirty = Boolean(event.detail?.dirty);
  }

  private managementView(): LockLearnManagementView | null {
    return this.renderRoot.querySelector<LockLearnManagementView>(
      "locklearn-management-view",
    );
  }

  private async saveAndNavigate(): Promise<void> {
    const pending = this.pendingNavigation;
    const management = this.managementView();
    if (pending === undefined || management === null) return;
    this.navigationSaving = true;
    try {
      const saved = await management.saveDirtyScopes();
      if (!saved) return;
      this.managementDirty = false;
      this.pendingNavigation = undefined;
      this.applyNavigation(pending);
    } finally {
      this.navigationSaving = false;
    }
  }

  private discardAndNavigate(): void {
    const pending = this.pendingNavigation;
    if (pending === undefined) return;
    this.managementView()?.discardDirtyScopes();
    this.managementDirty = false;
    this.pendingNavigation = undefined;
    this.applyNavigation(pending);
  }

  private stayOnDirtyForm(): void {
    this.pendingNavigation = undefined;
    this.requestUpdate();
  }

  private openTargetedSession(event: CustomEvent<{ session: SessionState }>): void {
    const session = event.detail?.session;
    if (
      session === undefined ||
      this.selectedProfileId === null ||
      session.profile_id !== this.selectedProfileId
    ) {
      return;
    }
    this.handoffSession = session;
    const route = ["quiz", "calibration"].includes(session.type) ? "quiz" : "learn";
    this.activeRoute = route;
    navigateToRoute(route);
  }

  private clearSessionHandoff(): void {
    this.handoffSession = undefined;
  }

  private async refreshManagement(): Promise<void> {
    if (this.hass === undefined) return;
    try {
      const profiles = await listVisibleProfiles(this.hass);
      // A Save and leave action may select another Profile while this request is in flight.
      const selected = this.selectedProfileId;
      this.profiles = profiles;
      this.selectedProfileId =
        selected !== null && profiles.some((profile) => profile.profile_id === selected)
          ? selected
          : this.bootstrapState === undefined
            ? (profiles[0]?.profile_id ?? null)
            : defaultProfileId(profiles, this.bootstrapState);
      if (!isRouteVisible(this.activeRoute, profiles)) {
        this.activeRoute = "home";
        navigateToRoute("home");
      }
      await this.loadDashboard();
    } catch (error) {
      this.errorMessage = error instanceof Error ? error.message : String(error);
    }
  }

  private async loadDashboard(): Promise<void> {
    if (this.hass === undefined || this.selectedProfileId === null) {
      this.dashboard = undefined;
      this.dashboardError = "";
      return;
    }
    const generation = ++this.dashboardGeneration;
    this.dashboardLoading = true;
    this.dashboardError = "";
    try {
      const dashboard = await getDashboard(this.hass, this.selectedProfileId);
      if (generation !== this.dashboardGeneration) return;
      this.dashboard = dashboard;
    } catch (error) {
      if (generation !== this.dashboardGeneration) return;
      this.dashboard = undefined;
      this.dashboardError = error instanceof Error ? error.message : String(error);
    } finally {
      if (generation === this.dashboardGeneration) {
        this.dashboardLoading = false;
      }
    }
  }

  private async copyDiagnostic(): Promise<void> {
    const diagnostic = [
      `LockLearn frontend protocol: ${FRONTEND_PROTOCOL_VERSION}`,
      `route: ${this.activeRoute}`,
      `online: ${this.online}`,
      `failures: ${this.loadFailures}`,
      `error: ${this.errorMessage}`,
    ].join("\n");
    try {
      await globalThis.navigator?.clipboard?.writeText(diagnostic);
      this.diagnosticNotice = this.t("state.diagnosticCopied");
    } catch {
      this.diagnosticNotice = diagnostic;
    }
  }

  private goHome(): void {
    globalThis.location?.assign("/");
  }

  private hardReload(): void {
    globalThis.location?.reload();
  }

  protected render() {
    if (this.status === "loading") {
      return this.renderState(this.t("state.loading"));
    }
    if (this.status === "protocol-mismatch") {
      return html`
        <main>
          <section class="state-card" role="alert">
            <h1>${this.t("state.protocol.title")}</h1>
            <p>${this.t("state.protocol.body")}</p>
            <button class="primary-button" @click=${this.hardReload}>
              ${this.t("state.protocol.reload")}
            </button>
            <div class="meta">
              frontend protocol ${FRONTEND_PROTOCOL_VERSION} · backend protocol
              ${this.bootstrapState?.frontend_protocol ?? "?"} · backend
              ${this.bootstrapState?.backend_version ?? "?"}
            </div>
          </section>
        </main>
      `;
    }
    if (this.status === "error") {
      return html`
        <main>
          <section class="state-card" role="alert">
            <h1>${this.t("state.error")}</h1>
            <p>${this.errorMessage}</p>
            <div class="guard-actions">
              <button class="primary-button" @click=${() => void this.load()}>
                ${this.t("state.retry")}
              </button>
              <button @click=${this.goHome}>${this.t("state.home")}</button>
              ${this.loadFailures >= 3
                ? html`<button @click=${() => void this.copyDiagnostic()}>
                    ${this.t("state.copyDiagnostic")}
                  </button>`
                : nothing}
            </div>
            ${this.diagnosticNotice
              ? html`<p class="meta" role="status">${this.diagnosticNotice}</p>`
              : nothing}
          </section>
        </main>
      `;
    }

    const primary = primaryNavigation(this.profiles);
    const navigation = primary.length === 0
      ? nothing
      : html`<ll-nav
          ?wide=${this.wide}
          .label=${this.t("nav.main")}
          .current=${primaryRouteOf(this.activeRoute) ?? ""}
          .items=${primary.map((item) => ({
            id: item.route,
            label: this.t(item.labelKey),
            icon: ICONS[item.icon],
          }))}
          @ll-navigate=${(event: CustomEvent<{ id: string }>) =>
            this.selectRoute(event.detail.id as RouteName)}
        ></ll-nav>`;
    return html`
      <div class="shell ${this.wide ? "wide" : "narrow"}">
        <header>
          ${needsHaMenuButton(this.narrow, this.hass)
            ? html`<button
                class="bar-button"
                aria-label=${this.t("nav.haMenu")}
                @click=${() => toggleHaMenu(this)}
              >
                ${ICONS.menu}
              </button>`
            : nothing}
          ${this.wide ? html`<div class="brand">${this.t("app.title")}</div>${navigation}` : nothing}
          ${this.renderProfileSelect()}
          <button
            class="bar-button"
            aria-haspopup="dialog"
            aria-label=${this.t("nav.manage")}
            @click=${() => (this.manageOpen = true)}
          >
            ${ICONS.manage}${this.wide ? html`<span>${this.t("nav.manage")}</span>` : nothing}
          </button>
        </header>
        ${this.online
          ? nothing
          : html`<div class="connection-banner" role="status">${this.t("state.offline")}</div>`}
        <main>
          ${this.renderReviewModes()}
          ${this.profiles.length === 0
            ? html`<locklearn-management-view
                .hass=${this.hass}
                .profile=${undefined}
                .route=${"profiles" as ManagementRoute}
                @locklearn-refresh=${() => void this.refreshManagement()}
              ></locklearn-management-view>`
            : this.activeRoute === "home"
              ? this.renderHome()
              : this.activeRoute === "learn"
                ? html`<locklearn-learn-view
                    .hass=${this.hass}
                    .profile=${this.profiles.find(
                      (profile) => profile.profile_id === this.selectedProfileId,
                    )}
                    .dashboard=${this.dashboard}
                    .externalSession=${this.handoffSession}
                    .levelTest=${this.levelTest}
                    @locklearn-session-handoff-consumed=${this.clearSessionHandoff}
                    @locklearn-open-session=${this.openTargetedSession}
                  ></locklearn-learn-view>`
                : this.activeRoute === "quiz"
                  ? html`<locklearn-quiz-view
                      .hass=${this.hass}
                      .profile=${this.profiles.find(
                        (profile) => profile.profile_id === this.selectedProfileId,
                      )}
                      .dashboard=${this.dashboard}
                      .externalSession=${this.handoffSession}
                      @locklearn-session-handoff-consumed=${this.clearSessionHandoff}
                      @locklearn-open-session=${this.openTargetedSession}
                    ></locklearn-quiz-view>`
                  : this.activeRoute === "exam"
                    ? html`<locklearn-exam-view
                        .hass=${this.hass}
                        .profile=${this.profiles.find(
                          (profile) => profile.profile_id === this.selectedProfileId,
                        )}
                        .dashboard=${this.dashboard}
                      ></locklearn-exam-view>`
                  : this.activeRoute === "stats"
                    ? html`<locklearn-stats-view
                        .hass=${this.hass}
                        .profile=${this.profiles.find(
                          (profile) => profile.profile_id === this.selectedProfileId,
                        )}
                        @locklearn-open-session=${this.openTargetedSession}
                      ></locklearn-stats-view>`
                    : this.activeRoute === "learning"
                    ? html`<locklearn-orientation-view
                        .hass=${this.hass}
                        .profile=${this.profiles.find(
                          (profile) => profile.profile_id === this.selectedProfileId,
                        )}
                        @locklearn-refresh=${() => void this.refreshManagement()}
                        @locklearn-open-level-test=${this.openLevelTest}
                      ></locklearn-orientation-view>`
                    : this.activeRoute === "sources"
                    ? html`<locklearn-dataset-view
                        .hass=${this.hass}
                        .admin=${this.bootstrapState?.is_admin ?? false}
                        @locklearn-refresh=${() => void this.refreshManagement()}
                      ></locklearn-dataset-view>`
                    : ["profiles", "tracks", "packs", "settings"].includes(this.activeRoute)
                    ? html`<locklearn-management-view
                        .hass=${this.hass}
                        .profile=${this.profiles.find(
                          (profile) => profile.profile_id === this.selectedProfileId,
                        )}
                        .route=${this.activeRoute as ManagementRoute}
                        @locklearn-refresh=${() => void this.refreshManagement()}
                        @locklearn-dirty-state-changed=${this.handleManagementDirty}
                      ></locklearn-management-view>`
                    : this.renderPlay()}
        </main>
        ${this.wide ? nothing : navigation}
        ${this.renderManageSheet()}
        ${this.pendingNavigation === undefined
          ? nothing
          : html`<div class="guard-backdrop">
              <section
                class="guard-dialog"
                role="dialog"
                aria-modal="true"
                aria-labelledby="unsaved-title"
              >
                <h2 id="unsaved-title">${this.t("form.navigationTitle")}</h2>
                <p>${this.t("form.navigationBody")}</p>
                <div class="guard-actions">
                  <button
                    class="primary-button"
                    @click=${() => void this.saveAndNavigate()}
                    ?disabled=${this.navigationSaving}
                  >
                    ${this.navigationSaving
                      ? this.t("form.saving")
                      : this.t("form.saveAndLeave")}
                  </button>
                  <button
                    @click=${this.discardAndNavigate}
                    ?disabled=${this.navigationSaving}
                  >
                    ${this.t("form.leaveWithoutSaving")}
                  </button>
                  <button
                    @click=${this.stayOnDirtyForm}
                    ?disabled=${this.navigationSaving}
                  >
                    ${this.t("form.stay")}
                  </button>
                </div>
              </section>
            </div>`}
      </div>
    `;
  }

  private renderHome() {
    if (this.dashboardLoading) {
      return html`<section class="page"><p>${this.t("dashboard.loading")}</p></section>`;
    }
    if (this.dashboardError) {
      return html`<section class="page" role="alert">
        <h1>${this.t("dashboard.error")}</h1>
        <p>${this.dashboardError}</p>
      </section>`;
    }
    if (this.dashboard === undefined) {
      return html`<section class="page"><p>${this.t("dashboard.noTracks")}</p></section>`;
    }
    return html`
      <section>
        <div class="home-header">
          <h1>${this.dashboard.profile.name}</h1>
        </div>
        ${this.renderOrientationInvite()}
        ${this.dashboard.tracks.length === 0
          ? html`<section class="page"><p>${this.t("dashboard.noTracks")}</p></section>`
          : html`<div class="track-grid">
              ${this.dashboard.tracks.map((track) => html`
                <article class="track-card">
                  <h2>${track.name}</h2>
                  <div class="track-languages">
                    ${track.source_language} → ${track.target_language}
                  </div>
                  <div class="metrics">
                    <div class="metric">
                      <div class="metric-label">${this.t("dashboard.dueToday")}</div>
                      <div class="metric-value">${track.due_today}</div>
                    </div>
                    <div class="metric">
                      <div class="metric-label">${this.t("dashboard.accuracy")}</div>
                      <div class="metric-value">${this.formatAccuracy(track.recent_verified_accuracy.accuracy)}</div>
                      <div class="metric-detail">
                        ${track.recent_verified_accuracy.correct}/${track.recent_verified_accuracy.total}
                      </div>
                    </div>
                    <div class="metric">
                      <div class="metric-label">${this.t("dashboard.latestVerified")}</div>
                      <div class="metric-value">
                        ${track.recent_verified_retention === null
                          ? this.t("dashboard.noVerified")
                          : track.recent_verified_retention.retained
                            ? this.t("dashboard.retained")
                            : this.t("dashboard.notRetained")}
                      </div>
                      ${track.recent_verified_retention === null
                        ? nothing
                        : html`<div class="metric-detail">
                            ${this.formatDateTime(
                              track.recent_verified_retention.created_at_utc,
                              this.dashboard?.profile.timezone,
                            )}
                          </div>`}
                    </div>
                    <div class="metric">
                      <div class="metric-label">${this.t("dashboard.lastSession")}</div>
                      <div class="metric-value">
                        ${track.last_session === null
                          ? this.t("dashboard.noSession")
                          : `${track.last_session.answered_count}/${track.last_session.question_count} ${this.t("dashboard.answered")}`}
                      </div>
                      ${track.last_session === null
                        ? nothing
                        : html`<div class="metric-detail">
                            ${this.formatDateTime(
                              track.last_session.completed_at_utc ??
                                track.last_session.last_activity_at_utc,
                              this.dashboard?.profile.timezone,
                            )}
                          </div>`}
                    </div>
                    <div class="metric">
                      <div class="metric-label">${this.t("dashboard.nextNotification")}</div>
                      <div class="metric-value">
                        ${track.next_notification === null
                          ? this.t("dashboard.noNotification")
                          : this.formatDateTime(
                              track.next_notification.effective_for_utc,
                              this.dashboard?.profile.timezone,
                            )}
                      </div>
                    </div>
                  </div>
                </article>
              `)}
            </div>`}
      </section>
    `;
  }

  private formatAccuracy(value: number | null): string {
    if (value === null) return "—";
    return new Intl.NumberFormat(this.locale(), {
      style: "percent",
      maximumFractionDigits: 0,
    }).format(value);
  }

  private formatDateTime(value: string, timeZone?: string): string {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "—";
    return new Intl.DateTimeFormat(this.locale(), {
      dateStyle: "short",
      timeStyle: "short",
      ...(timeZone === undefined ? {} : { timeZone }),
    }).format(date);
  }

  private renderState(message: string) {
    return html`<main><section class="state-card"><p>${message}</p></section></main>`;
  }

  private renderProfileSelect() {
    if (this.profiles.length === 0) return nothing;
    const groups = groupProfiles(this.profiles);
    const options = (profiles: VisibleProfile[], label: string) =>
      profiles.length === 0
        ? nothing
        : html`<optgroup label=${label}>
            ${profiles.map(
              (profile) => html`<option
                value=${profile.profile_id}
                ?selected=${profile.profile_id === this.selectedProfileId}
              >${profile.name}</option>`,
            )}
          </optgroup>`;
    return html`<select
      class="profile-select"
      aria-label=${this.t("profile.select")}
      .value=${this.selectedProfileId ?? ""}
      @change=${this.selectProfile}
    >
      ${options(groups.mine, this.t("profile.mine"))}
      ${options(groups.shared, this.t("profile.shared"))}
    </select>`;
  }

  private renderReviewModes() {
    if (this.profiles.length === 0 || primaryRouteOf(this.activeRoute) !== "quiz") return nothing;
    return html`<nav class="review-modes" aria-label=${this.t("nav.reviewModes")}>
      ${REVIEW_MODES.map((mode) => this.renderRouteButton(mode))}
    </nav>`;
  }

  private renderRouteButton(item: NavigationItem) {
    return html`<button
      aria-current=${this.activeRoute === item.route ? "page" : nothing}
      @click=${() => {
        this.manageOpen = false;
        this.selectRoute(item.route);
      }}
    >
      ${this.t(item.labelKey)}
    </button>`;
  }

  private renderManageSheet() {
    return html`<ll-sheet
      .heading=${this.t("nav.manage")}
      .closeLabel=${this.t("common.close")}
      ?open=${this.manageOpen}
      @ll-close=${() => (this.manageOpen = false)}
    >
      <ul class="manage-list">
        ${managementNavigation(this.profiles).map(
          (item) => html`<li>${this.renderRouteButton(item)}</li>`,
        )}
      </ul>
      <label class="scheme-choice">
        <span>${this.t("scheme.label")}</span>
        <select @change=${this.selectScheme}>
          ${SCHEME_PREFERENCES.map(
            (preference) =>
              html`<option value=${preference} ?selected=${preference === this.schemePreference}>
                ${this.t(`scheme.${preference}`)}
              </option>`,
          )}
        </select>
      </label>
    </ll-sheet>`;
  }

  /** The games come with UX-R.11; until then this screen leads somewhere useful. */
  private renderPlay() {
    return html`<section class="page">
      <h1>${this.t("nav.play")}</h1>
      <p>${this.t("play.body")}</p>
      <div class="play-actions">
        <ll-button variant="primary" @click=${() => this.selectRoute("learn")}>
          ${this.t("play.learn")}
        </ll-button>
        <ll-button @click=${() => this.selectRoute("quiz")}>${this.t("play.review")}</ll-button>
      </div>
    </section>`;
  }
}

function showHardReloadOverlay(
  existingProtocol: number | null,
): void {
  if (typeof document === "undefined") return;
  if (document.getElementById(HARD_RELOAD_OVERLAY_ID) !== null) return;

  const overlay = document.createElement("div");
  overlay.id = HARD_RELOAD_OVERLAY_ID;
  overlay.setAttribute("role", "alert");
  overlay.style.cssText =
    "position:fixed;inset:0;z-index:2147483647;display:grid;place-items:center;" +
    `padding:24px;background:${VEILLEUSE_LIGHT.ground};` +
    `color:${VEILLEUSE_LIGHT.text};color-scheme:light;font-family:system-ui,sans-serif`;

  const card = document.createElement("div");
  card.style.cssText =
    `max-width:680px;padding:24px;border:1px solid ${VEILLEUSE_LIGHT.line};` +
    `border-radius:18px;background:${VEILLEUSE_LIGHT.surface}`;

  const title = document.createElement("h1");
  title.textContent = "LockLearn was updated";
  const body = document.createElement("p");
  body.textContent =
    "An older LockLearn panel is still loaded in this browser. Perform a full browser reload before continuing.";
  const meta = document.createElement("p");
  meta.textContent =
    `loaded protocol ${existingProtocol ?? "unknown"} · current protocol ${FRONTEND_PROTOCOL_VERSION}`;
  const button = document.createElement("button");
  button.textContent = "Reload now";
  button.addEventListener("click", () => globalThis.location?.reload());

  card.append(title, body, meta, button);
  overlay.append(card);
  document.body.append(overlay);
}

const existing = customElements.get(
  "locklearn-panel",
) as LockLearnElementConstructor | undefined;
const registration = registrationDecision(existing);

if (registration.kind === "define") {
  customElements.define("locklearn-panel", LockLearnPanel);
} else if (registration.kind === "reload") {
  showHardReloadOverlay(registration.existingProtocol);
}

declare global {
  interface HTMLElementTagNameMap {
    "locklearn-panel": LockLearnPanel;
  }
}
