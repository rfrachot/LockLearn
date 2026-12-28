import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import { property, state } from "lit/decorators.js";

import { interactiveAccessibilityStyles } from "./content-renderer";
import "./design-system";
import { alsoNew, homeAction, type HomeAction, type TrackReadiness } from "./home-model";
import { interfaceLanguage, translate, type TranslationKey, type UiLanguage } from "./i18n";
import { preferredQuizFormat, wordingKey } from "./orientation-model";
import {
  endSession,
  getSession,
  getSessionAvailability,
  startLearnSession,
  startQuizSession,
  type DashboardResponse,
  type DashboardTrack,
  type HomeAssistantLike,
  type SessionState,
  type VisibleProfile,
} from "./protocol";
import { canQuizProfile } from "./quiz-model";
import { navigateToRoute } from "./router";

/** Home: one thing to do now, the goal of the day, then the Tracks (UX-R.3). */
export class LockLearnHomeView extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistantLike;
  @property({ attribute: false }) profile?: VisibleProfile;
  @property({ attribute: false }) dashboard?: DashboardResponse;

  @state() private readiness?: TrackReadiness[];
  @state() private busy = false;
  @state() private errorMessage = "";

  private generation = 0;
  private readonly refreshOnReturn = (): void => {
    if (document.visibilityState === "visible") void this.loadReadiness();
  };

  static styles = [
    interactiveAccessibilityStyles,
    css`
      :host {
        display: block;
        max-width: 960px;
        margin-inline: auto;
        color: var(--ll-text);
        font-family: var(--ll-font-ui);
      }
      .stack {
        display: grid;
        gap: var(--ll-space-5);
      }
      h1,
      h2,
      h3,
      p {
        margin: 0;
        overflow-wrap: anywhere;
      }
      h1 {
        color: var(--ll-muted);
        font: 700 var(--ll-text-lead) / 1.3 var(--ll-font-display);
      }
      h2 {
        font: 700 var(--ll-text-title) / 1.25 var(--ll-font-display);
      }
      h3 {
        font: 700 var(--ll-text-body) / 1.4 var(--ll-font-ui);
      }
      /* The profile menu already shows the name; a page still needs its title. */
      .for-screen-readers {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
      .now {
        display: grid;
        gap: var(--ll-space-4);
        justify-items: start;
      }
      .now h2 {
        font-size: var(--ll-text-hero);
        line-height: 1.15;
      }
      .now ll-button {
        width: min(100%, 360px);
      }
      .child .now ll-button {
        font-size: 1.2em;
      }
      .muted {
        color: var(--ll-muted);
        font-size: var(--ll-text-small);
        line-height: 1.5;
      }
      .error {
        color: var(--ll-ko);
      }
      .row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: var(--ll-space-3);
      }
      .goal {
        display: grid;
        gap: var(--ll-space-3);
      }
      .tracks {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr));
        gap: var(--ll-space-4);
        margin: var(--ll-space-3) 0 0;
        padding: 0;
        list-style: none;
      }
      .due {
        margin-top: var(--ll-space-2);
      }
    `,
  ];

  connectedCallback(): void {
    super.connectedCallback();
    document.addEventListener("visibilitychange", this.refreshOnReturn);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    document.removeEventListener("visibilitychange", this.refreshOnReturn);
    this.generation += 1;
  }

  protected willUpdate(changed: PropertyValues<this>): void {
    if (!changed.has("dashboard")) return;
    const previous = changed.get("dashboard");
    if (previous?.profile.profile_id !== this.dashboard?.profile.profile_id) {
      this.readiness = undefined;
      this.errorMessage = "";
    }
    void this.loadReadiness();
  }

  private locale(): UiLanguage {
    return interfaceLanguage(this.hass);
  }

  private isChild(): boolean {
    return this.profile?.preset === "child";
  }

  private t(key: string, values: Record<string, string | number> = {}): string {
    let text = translate(this.locale(), wordingKey(key, this.isChild()));
    for (const [name, value] of Object.entries(values)) {
      text = text.replace(`{${name}}`, () => String(value));
    }
    return text;
  }

  private time(value: string): string {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "—";
    return new Intl.DateTimeFormat(this.locale(), {
      weekday: "short",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: this.dashboard?.profile.timezone,
    }).format(date);
  }

  private async loadReadiness(): Promise<void> {
    const generation = ++this.generation;
    const { hass, dashboard } = this;
    if (hass === undefined || dashboard === undefined) return;
    try {
      const profileId = dashboard.profile.profile_id;
      const readiness = await Promise.all(
        dashboard.tracks.map(async (track) => {
          const [quiz, learn] = await Promise.all([
            getSessionAvailability(hass, profileId, track.track_id, "quiz"),
            getSessionAvailability(hass, profileId, track.track_id, "learn"),
          ]);
          return { track, quiz, learn };
        }),
      );
      if (generation === this.generation) this.readiness = readiness;
    } catch (error) {
      if (generation !== this.generation) return;
      this.readiness = [];
      this.errorMessage = error instanceof Error ? error.message : String(error);
    }
  }

  private async open(start: () => Promise<SessionState>): Promise<void> {
    if (this.busy) return;
    this.busy = true;
    this.errorMessage = "";
    try {
      const session = await start();
      this.dispatchEvent(
        new CustomEvent("locklearn-open-session", {
          detail: { session },
          bubbles: true,
          composed: true,
        }),
      );
    } catch (error) {
      this.errorMessage = error instanceof Error ? error.message : String(error);
      void this.loadReadiness();
    } finally {
      this.busy = false;
    }
  }

  private startLearning(track: DashboardTrack): void {
    void this.open(() =>
      startLearnSession(this.hass!, this.dashboard!.profile.profile_id, track.track_id),
    );
  }

  private run(action: Exclude<HomeAction, { kind: "none" }>): void {
    if (action.kind === "learn") {
      this.startLearning(action.track);
      return;
    }
    void this.open(() =>
      action.kind === "resume"
        ? getSession(this.hass!, action.sessionId)
        : startQuizSession(
            this.hass!,
            this.dashboard!.profile.profile_id,
            action.track.track_id,
            undefined,
            preferredQuizFormat(this.profile),
          ),
    );
  }

  /** Ends an unfinished session, so that Home can offer something else. */
  private async stop(sessionId: string): Promise<void> {
    if (this.busy || this.hass === undefined) return;
    this.busy = true;
    this.errorMessage = "";
    try {
      await endSession(this.hass, sessionId);
      this.dispatchEvent(
        new CustomEvent("locklearn-session-left", { bubbles: true, composed: true }),
      );
    } catch (error) {
      this.errorMessage = error instanceof Error ? error.message : String(error);
    } finally {
      this.busy = false;
    }
  }

  protected render() {
    const dashboard = this.dashboard;
    if (dashboard === undefined) return nothing;
    return html`<section class="stack ${this.isChild() ? "child" : ""}">
      <h1 class="for-screen-readers">${dashboard.profile.name}</h1>
      ${dashboard.tracks.length === 0 ? this.renderNoTrack() : this.renderNow(dashboard)}
      ${this.errorMessage
        ? html`<p class="error" role="alert">${this.errorMessage}</p>`
        : nothing}
      <slot></slot>
      ${dashboard.tracks.length === 0
        ? nothing
        : html`${this.renderWriting()}${this.renderGames()}${this.renderGoal(dashboard)}
          ${this.isChild() ? nothing : this.renderTracks(dashboard)}`}
    </section>`;
  }

  private renderNoTrack() {
    return html`<ll-card>
      <div class="now">
        <p>${this.t("dashboard.noTracks")}</p>
        ${canQuizProfile(this.profile)
          ? html`<ll-button variant="primary" @click=${() => navigateToRoute("tracks")}>
              ${this.t("home.createTrack")}
            </ll-button>`
          : nothing}
      </div>
    </ll-card>`;
  }

  private renderNow(dashboard: DashboardResponse) {
    if (!canQuizProfile(this.profile)) {
      return html`<p class="muted">${this.t("learn.readOnly")}</p>`;
    }
    if (this.readiness === undefined) {
      return html`<ll-card><p role="status">${this.t("home.checking")}</p></ll-card>`;
    }
    const action = homeAction(dashboard, this.readiness);
    if (action.kind === "none") {
      return html`<ll-card>
        <div class="now">
          <h2>${this.t("home.done")}</h2>
          <p class="muted">
            ${action.nextAtUtc === null
              ? this.t("home.noNext")
              : this.t("home.next", { time: this.time(action.nextAtUtc) })}
          </p>
        </div>
      </ll-card>`;
    }
    const extra = action.kind === "review" ? alsoNew(this.readiness) : null;
    const title: TranslationKey =
      action.kind === "resume"
        ? "home.resume"
        : action.count === 1
          ? `home.${action.kind}One`
          : `home.${action.kind}`;
    return html`<ll-card lit>
        <div class="now">
          <h2>${this.t(title, action.kind === "resume" ? {} : { n: action.count })}</h2>
          <p class="muted">
            ${action.kind === "resume"
              ? `${this.t(action.mode === "quiz" ? "quiz.title" : "learn.title")} · ${action.track.name}`
              : action.track.name}
          </p>
          <ll-button variant="primary" ?disabled=${this.busy} @click=${() => this.run(action)}>
            ${this.t(`home.${action.kind}Action`)}
          </ll-button>
          ${action.kind === "resume"
            ? html`<ll-button
                variant="quiet"
                ?disabled=${this.busy}
                @click=${() => void this.stop(action.sessionId)}
              >
                ${this.t("home.stop")}
              </ll-button>`
            : nothing}
        </div>
      </ll-card>
      ${extra === null
        ? nothing
        : html`<div class="row">
            <p class="muted">
              ${this.t("home.alsoNewBody", { track: extra.track.name, n: extra.atMost })}
            </p>
            <ll-button ?disabled=${this.busy} @click=${() => this.startLearning(extra.track)}>
              ${this.t("home.alsoNew")}
            </ll-button>
          </div>`}`;
  }

  /** Shown when the learning choices put writing forward (ADR-0062). */
  private renderWriting() {
    if (this.preference("guided_drawing") !== "featured") return nothing;
    if (!this.dashboard?.tracks.some((track) => track.has_drawing !== false)) return nothing;
    return html`<ll-card>
      <div class="row">
        <div>
          <h2>${this.t("draw.homeTitle")}</h2>
          <p class="muted">${this.t("draw.homeBody")}</p>
        </div>
        <ll-button @click=${() => navigateToRoute("draw")}>${this.t("draw.homeAction")}</ll-button>
      </div>
    </ll-card>`;
  }

  private preference(name: string): unknown {
    const preferences = this.profile?.settings?.learning_preferences;
    return typeof preferences === "object" && preferences !== null
      ? (preferences as Record<string, unknown>)[name]
      : undefined;
  }

  /** "hidden" and an unanswered questionnaire leave the games under Play. */
  private renderGames() {
    const games = this.preference("games_on_home");
    if (games !== "featured" && games !== "listed") return nothing;
    return html`<ll-card>
      <div class="row">
        <div>
          <h2>${this.t("play.homeTitle")}</h2>
          ${games === "featured" ? html`<p class="muted">${this.t("play.homeBody")}</p>` : nothing}
        </div>
        <ll-button @click=${() => navigateToRoute("play")}>${this.t("nav.play")}</ll-button>
      </div>
    </ll-card>`;
  }

  private renderGoal({ streak }: DashboardResponse) {
    const { treated_due: done, target } = streak.today;
    const progress =
      target === 0
        ? this.t("home.goalNone")
        : this.t(done >= target ? "home.goalReached" : "home.goalProgress", { done, target });
    return html`<ll-card>
      <section class="goal" aria-labelledby="goal">
        <div class="row">
          <h2 id="goal">${this.t("home.goal")}</h2>
          ${streak.days === 0
            ? nothing
            : html`<ll-chip tone="active">
                ${this.t(streak.days === 1 ? "home.streakOne" : "home.streak", { n: streak.days })}
              </ll-chip>`}
        </div>
        ${target === 0
          ? nothing
          : html`<ll-progress .value=${done} .max=${target} .label=${progress}></ll-progress>`}
        <p>${progress}</p>
        ${streak.days === 0 && target > 0
          ? html`<p class="muted">${this.t("home.streakNone")}</p>`
          : streak.days > 0 && streak.grace_days_used > 0
            ? html`<p class="muted">${this.t("home.grace")}</p>`
            : nothing}
      </section>
    </ll-card>`;
  }

  private renderTracks(dashboard: DashboardResponse) {
    return html`<section aria-labelledby="tracks">
      <h2 id="tracks">${this.t("home.tracks")}</h2>
      <ul class="tracks">
        ${dashboard.tracks.map(
          (track) => html`<li>
            <ll-card>
              <h3>${track.name}</h3>
              <p class="due">
                ${track.due_today === 0
                  ? this.t("home.trackUpToDate")
                  : this.t("home.trackDue", { n: track.due_today })}
              </p>
              ${(track.states.new ?? 0) === 0
                ? nothing
                : html`<p class="muted">${this.t("home.trackNew", { n: track.states.new })}</p>`}
              ${track.next_notification === null
                ? nothing
                : html`<p class="muted">
                    ${this.t("home.trackReminder", {
                      time: this.time(track.next_notification.effective_for_utc),
                    })}
                  </p>`}
            </ll-card>
          </li>`,
        )}
      </ul>
    </section>`;
  }
}

if (
  globalThis.customElements !== undefined &&
  customElements.get("locklearn-home-view") === undefined
) {
  customElements.define("locklearn-home-view", LockLearnHomeView);
}

declare global {
  interface HTMLElementTagNameMap {
    "locklearn-home-view": LockLearnHomeView;
  }
}
