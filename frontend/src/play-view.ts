import { LitElement, css, html, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import { keyed } from "lit/directives/keyed.js";

import "./game-board";
import type { GameOverDetail } from "./game-board";
import {
  GAMES,
  MINIMUM_ITEMS,
  formatTime,
  gameItems,
  pickDistinct,
  twinPairs,
  type GameItem,
  type GameName,
  type Pace,
} from "./games-model";
import { interfaceLanguage, translate, type UiLanguage } from "./i18n";
import {
  practiceDeck,
  type DashboardResponse,
  type HomeAssistantLike,
  type VisibleProfile,
} from "./protocol";
import { navigateToRoute } from "./router";
import {
  contentText,
  fillText,
  renderCelebration,
  renderChoices,
  sessionStyles,
  trackLabel,
  type Translate,
} from "./session-ui";

interface Run {
  game: GameName;
  duel: boolean;
  /** A new number starts a new board. */
  number: number;
}

/** The games: choose one, play as long as wanted, then see what to work on (UX-R.11). */
export class LockLearnPlayView extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistantLike;
  @property({ attribute: false }) profile?: VisibleProfile;
  @property({ attribute: false }) dashboard?: DashboardResponse;

  @state() private trackId = "";
  @state() private items?: GameItem[];
  @state() private pace: Pace = "timed";
  @state() private run?: Run;
  @state() private result?: GameOverDetail & { best?: string; record: boolean };
  @state() private errorMessage = "";

  private generation = 0;
  private announced = false;

  static styles = [
    sessionStyles,
    css`
      .games {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(260px, 100%), 1fr));
        gap: var(--ll-space-4);
      }
      .game {
        display: grid;
        gap: var(--ll-space-3);
        align-content: space-between;
        height: 100%;
      }
      .face {
        display: flex;
        align-items: baseline;
        gap: var(--ll-space-3);
        font-size: 2rem;
        line-height: 1.2;
      }
      .face span:nth-child(2) {
        color: var(--ll-lamp-text);
      }
      .big {
        font: 700 3.5rem/1 var(--ll-font-display);
        text-align: center;
      }
      .center {
        text-align: center;
      }
    `,
  ];

  protected willUpdate(changed: Map<PropertyKey, unknown>): void {
    const previous = changed.get("profile") as VisibleProfile | undefined;
    const otherProfile =
      changed.has("profile") && previous?.profile_id !== this.profile?.profile_id;
    if (otherProfile) this.pace = this.isChild() ? "calm" : "timed";
    const tracks = this.dashboard?.tracks ?? [];
    if (otherProfile || !tracks.some((track) => track.track_id === this.trackId)) {
      const next = tracks[0]?.track_id ?? "";
      if (otherProfile || next !== this.trackId) this.selectTrack(next);
    }
  }

  protected updated(): void {
    const running = this.run !== undefined && this.result === undefined;
    if (running === this.announced) return;
    this.announced = running;
    this.dispatchEvent(
      new CustomEvent("locklearn-session-active", {
        detail: { active: running },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private isChild(): boolean {
    return this.profile?.preset === "child";
  }

  private selectTrack(trackId: string): void {
    this.trackId = trackId;
    this.items = undefined;
    this.run = undefined;
    this.result = undefined;
    this.errorMessage = "";
    void this.load();
  }

  private async load(): Promise<void> {
    if (this.hass === undefined || this.profile === undefined || this.trackId === "") return;
    const generation = ++this.generation;
    try {
      const cards = await practiceDeck(this.hass, this.profile.profile_id, this.trackId);
      if (generation === this.generation) this.items = gameItems(cards);
    } catch (error) {
      if (generation === this.generation) {
        this.errorMessage = error instanceof Error ? error.message : String(error);
      }
    }
  }

  private playable(game: GameName): boolean {
    const items = this.items ?? [];
    return game === "twins"
      ? twinPairs(items).length > 0
      : pickDistinct(items, MINIMUM_ITEMS[game]).length === MINIMUM_ITEMS[game];
  }

  private start(game: GameName, duel = false): void {
    this.result = undefined;
    this.run = { game, duel, number: (this.run?.number ?? 0) + 1 };
  }

  /** A record is a small pleasure of this device: it is not learning data. */
  private recordKey(game: GameName, pace: Pace): string {
    const base = `locklearn:game-record:${this.profile?.profile_id ?? ""}:${this.trackId}:${game}`;
    return pace === "sprint" ? `${base}:time` : base;
  }

  /** The best score, or the best time of a sprint in seconds; 0 without one. */
  private best(game: GameName, pace: Pace): number {
    try {
      return Number(globalThis.localStorage?.getItem(this.recordKey(game, pace)) ?? 0) || 0;
    } catch {
      return 0;
    }
  }

  private finish(event: CustomEvent<GameOverDetail>): void {
    const run = this.run;
    if (run === undefined) return;
    const { score, time } = event.detail;
    // A sprint stopped before its goal has no time to compare.
    const value = run.duel || this.pace === "calm" ? undefined : this.pace === "sprint" ? time : score;
    const before = this.best(run.game, this.pace);
    const record =
      value !== undefined &&
      value > 0 &&
      (before === 0 || (this.pace === "sprint" ? value < before : value > before));
    if (record) {
      try {
        globalThis.localStorage?.setItem(this.recordKey(run.game, this.pace), String(value));
      } catch {
        // Private browsing: the record lasts for this run only.
      }
    }
    const best = record ? value : before;
    this.result = {
      ...event.detail,
      record,
      best: run.duel || this.pace === "calm" || best === 0 ? undefined : this.bestText(this.pace, best),
    };
  }

  private bestText(pace: Pace, value: number): string {
    return pace === "sprint"
      ? this.t("play.bestTime", { time: formatTime(value, this.locale()) })
      : this.t("play.best", { n: value });
  }

  private locale(): UiLanguage {
    return interfaceLanguage(this.hass);
  }

  private readonly t: Translate = (key, values) =>
    fillText(translate(this.locale(), key), values);

  protected render() {
    if (this.run === undefined) return this.renderHub();
    if (this.result !== undefined) return this.renderResult(this.run, this.result);
    return html`<section>
      <h1>${this.t(`play.${this.run.game}.name`)}</h1>
      ${keyed(
        this.run.number,
        html`<locklearn-game-board
          .hass=${this.hass}
          .items=${this.items ?? []}
          .game=${this.run.game}
          .pace=${this.pace}
          .child=${this.isChild()}
          .duel=${this.run.duel}
          @locklearn-game-over=${this.finish}
        ></locklearn-game-board>`,
      )}
    </section>`;
  }

  private renderHub() {
    const tracks = this.dashboard?.tracks ?? [];
    const loading = this.items === undefined && this.trackId !== "" && this.errorMessage === "";
    const none = !loading && !GAMES.some((game) => this.playable(game));
    return html`<section class="stack">
      <h1>${this.t("nav.play")}</h1>
      ${tracks.length < 2
        ? nothing
        : html`<label class="field">
            <span>${this.t("learn.track")}</span>
            <select
              @change=${(event: Event) =>
                this.selectTrack((event.target as HTMLSelectElement).value)}
            >
              ${tracks.map(
                (track) => html`<option
                  value=${track.track_id}
                  ?selected=${track.track_id === this.trackId}
                >
                  ${trackLabel(track, this.locale())}
                </option>`,
              )}
            </select>
          </label>`}
      ${this.errorMessage ? html`<p class="error" role="alert">${this.errorMessage}</p>` : nothing}
      ${loading
        ? html`<p role="status">${this.t("common.loading")}</p>`
        : none
          ? html`<ll-card lit>
              <div class="setup">
                <h2>${this.t("play.empty")}</h2>
                <p>${this.t("play.emptyBody")}</p>
                <div class="actions">
                  <ll-button variant="primary" @click=${() => navigateToRoute("learn")}
                    >${this.t("play.learn")}</ll-button
                  >
                </div>
              </div>
            </ll-card>`
          : renderChoices<Pace>({
              name: "pace",
              legend: this.t("play.pace"),
              choices: [
                { value: "timed", label: this.t("play.timed") },
                { value: "sprint", label: this.t("play.sprint") },
                { value: "calm", label: this.t("play.calm") },
              ],
              value: this.pace,
              onChange: (value) => (this.pace = value),
            })}
      ${loading
        ? nothing
        : html`<div class="games">
              ${none ? nothing : GAMES.map((game) => this.renderGame(game))}
              ${this.renderCalligraphy()}
            </div>
            <p class="muted">${this.t("play.neverCounts")}</p>`}
    </section>`;
  }

  private renderGame(game: GameName) {
    const bests = (["timed", "sprint"] as const).flatMap((pace) => {
      const value = this.best(game, pace);
      return value === 0 ? [] : [this.bestText(pace, value)];
    });
    const playable = this.playable(game);
    return html`<ll-card>
      <div class="game">
        <div class="setup">
          ${this.renderFace(game)}
          <h2>${this.t(`play.${game}.name`)}</h2>
          <p class="muted">
            ${this.t(playable ? `play.${game}.body` : "play.needsMore")}
          </p>
          ${bests.length === 0 ? nothing : html`<p class="muted">${bests.join(" · ")}</p>`}
        </div>
        <div class="actions">
          <ll-button
            variant="primary"
            ?disabled=${!playable}
            .label=${`${this.t("play.start")} ${this.t(`play.${game}.name`)}`}
            @click=${() => this.start(game)}
            >${this.t("play.start")}</ll-button
          >
          ${game === "karuta" && playable
            ? html`<ll-button @click=${() => this.start(game, true)}
                >${this.t("play.karuta.duel")}</ll-button
              >`
            : nothing}
        </div>
      </div>
    </ll-card>`;
  }

  /** A taste of the game, made of the player's own cards. */
  private renderFace(game: GameName) {
    const items = this.items ?? [];
    const shown =
      game === "twins" ? (twinPairs(items)[0] ?? []) : items.slice(0, game === "karuta" ? 3 : 1);
    return html`<div class="face" aria-hidden="true">
      ${shown.map((item) => contentText(item.sign.text, item.sign.language))}
      ${game === "typing" ? html`<span>${shown[0]?.clue.text}</span>` : nothing}
    </div>`;
  }

  private renderCalligraphy() {
    return html`<ll-card>
      <div class="game">
        <div class="setup">
          <h2>${this.t("play.calligraphy.name")}</h2>
          <p class="muted">${this.t("play.calligraphy.body")}</p>
        </div>
        <div class="actions">
          <ll-button @click=${() => navigateToRoute("draw")}>${this.t("draw.homeAction")}</ll-button>
        </div>
      </div>
    </ll-card>`;
  }

  private renderResult(run: Run, result: NonNullable<typeof this.result>) {
    const winner =
      result.duel === undefined || result.duel[0] === result.duel[1]
        ? 0
        : result.duel[0] > result.duel[1]
          ? 1
          : 2;
    return html`<section class="stack">
      <ll-card class="enter" lit>
        <div class="setup">
          ${result.score === 0 ? nothing : renderCelebration()}
          <h2 class="center">
            ${result.duel !== undefined
              ? this.t(winner === 0 ? "play.draw" : "play.winner", { n: winner })
              : this.t(result.record ? "play.record" : "play.over")}
          </h2>
          <p class="big">
            ${result.duel !== undefined
              ? `${result.duel[0]} – ${result.duel[1]}`
              : result.time !== undefined
                ? formatTime(result.time, this.locale())
                : result.score}
          </p>
          ${result.best === undefined
            ? nothing
            : html`<p class="muted center">${result.best}</p>`}
          <div class="actions">
            <ll-button variant="primary" @click=${() => this.start(run.game, run.duel)}
              >${this.t("play.again")}</ll-button
            >
            <ll-button @click=${() => (this.run = undefined)}>${this.t("play.others")}</ll-button>
          </div>
        </div>
      </ll-card>
      ${result.missed.length === 0
        ? nothing
        : html`<ll-card>
            <div class="setup">
              <h2>${this.t("play.missed")}</h2>
              <ul class="options">
                ${result.missed.slice(0, 8).map(
                  (item) => html`<li class="option">
                    <strong>${contentText(item.sign.text, item.sign.language)}</strong>
                    <span>${contentText(item.clue.text, item.clue.language)}</span>
                  </li>`,
                )}
              </ul>
              <div class="actions">
                <ll-button @click=${() => navigateToRoute("quiz")}>${this.t("play.review")}</ll-button>
              </div>
            </div>
          </ll-card>`}
    </section>`;
  }
}

if (
  globalThis.customElements !== undefined &&
  customElements.get("locklearn-play-view") === undefined
) {
  customElements.define("locklearn-play-view", LockLearnPlayView);
}

declare global {
  interface HTMLElementTagNameMap {
    "locklearn-play-view": LockLearnPlayView;
  }
}
