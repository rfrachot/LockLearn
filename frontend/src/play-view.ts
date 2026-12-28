import { LitElement, css, html, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import { keyed } from "lit/directives/keyed.js";

import "./game-board";
import "./replay-cards";
import type { GameOverDetail } from "./game-board";
import {
  MINIMUM_ITEMS,
  formatTime,
  gameItems,
  gamesFor,
  itemsOf,
  pickDistinct,
  twinPairs,
  type GameItem,
  type GameName,
  type Pace,
} from "./games-model";
import { interfaceLanguage, translate, type UiLanguage } from "./i18n";
import {
  getSessionAvailability,
  practiceDeck,
  startQuizSession,
  type DashboardResponse,
  type HomeAssistantLike,
  type VisibleProfile,
} from "./protocol";
import { ReadingAid, readingChoice } from "./reading-aid";
import { navigateToRoute } from "./router";
import { scrollToTop } from "./scroll";
import {
  contentText,
  pictureContent,
  preloadPicture,
  fillText,
  renderCelebration,
  renderChoices,
  renderConfetti,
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
/** Right answers without a mistake that are worth a celebration. */
const FLAWLESS_FROM = 5;

export class LockLearnPlayView extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistantLike;
  @property({ attribute: false }) profile?: VisibleProfile;
  @property({ attribute: false }) dashboard?: DashboardResponse;

  @state() private trackId = "";
  @state() private items?: GameItem[];
  @state() private pace: Pace = "timed";
  @state() private run?: Run;
  @state() private result?: GameOverDetail & { best?: string; record: boolean };
  /** Missed items being seen again. */
  @state() private replay?: readonly GameItem[];
  /** How many cards of the missed items the schedule wants today. */
  @state() private due = 0;
  @state() private busy = false;
  @state() private errorMessage = "";

  private readonly reading = new ReadingAid(this, () => ({
    hass: this.hass,
    profileId: this.profile?.profile_id,
    trackId: this.trackId,
    version: readingChoice(this.profile?.settings),
  }));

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
        align-items: center;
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
      .record {
        color: var(--ll-lamp-text);
        animation: pop var(--ll-motion-reward) var(--ll-ease) backwards;
        animation-delay: calc(var(--ll-motion-reward) * 0.3);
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

  protected updated(changed: Map<PropertyKey, unknown>): void {
    if (this.hasUpdated && ["run", "result", "replay"].some((name) => changed.has(name))) {
      scrollToTop(this);
    }
    const running =
      this.replay !== undefined || (this.run !== undefined && this.result === undefined);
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
    this.replay = undefined;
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

  private itemsFor(game: GameName): readonly GameItem[] {
    return itemsOf(game, this.items ?? []);
  }

  private playable(game: GameName): boolean {
    const items = this.itemsFor(game);
    return game === "twins"
      ? twinPairs(items).length > 0
      : pickDistinct(items, MINIMUM_ITEMS[game]).length === MINIMUM_ITEMS[game];
  }

  private start(game: GameName, duel = false): void {
    this.result = undefined;
    this.run = { game, duel, number: (this.run?.number ?? 0) + 1 };
    // The clock runs: no question should wait for its drawing.
    if (game === "pictures") for (const { clue } of this.itemsFor(game)) preloadPicture(clue.text);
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
    // The recap teaches the reading, not the picture that was asked.
    const missed = event.detail.missed.map(
      ({ id }) => this.items?.find((item) => item.id === id),
    ).filter((item) => item !== undefined);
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
      missed,
      record,
      best: run.duel || this.pace === "calm" || best === 0 ? undefined : this.bestText(this.pace, best),
    };
    void this.countDue(missed);
  }

  private missedCards(items: readonly GameItem[]): string[] {
    return items.flatMap((item) => item.cards).slice(0, 100);
  }

  /** Reviewing early would spoil the schedule: only cards due now are offered. */
  private async countDue(missed: readonly GameItem[]): Promise<void> {
    this.due = 0;
    if (this.hass === undefined || this.profile === undefined || missed.length === 0) return;
    const result = this.result;
    try {
      const { available_now: due } = await getSessionAvailability(
        this.hass,
        this.profile.profile_id,
        this.trackId,
        "quiz",
        { card_keys: this.missedCards(missed) },
      );
      if (result === this.result) this.due = due;
    } catch {
      // Without an answer, the practice of the missed cards stays offered.
    }
  }

  private async review(missed: readonly GameItem[]): Promise<void> {
    if (this.hass === undefined || this.profile === undefined || this.busy) return;
    this.busy = true;
    this.errorMessage = "";
    try {
      const session = await startQuizSession(
        this.hass,
        this.profile.profile_id,
        this.trackId,
        undefined,
        "mixed",
        undefined,
        this.missedCards(missed),
      );
      this.dispatchEvent(
        new CustomEvent("locklearn-open-session", {
          detail: { session },
          bubbles: true,
          composed: true,
        }),
      );
    } catch (error) {
      this.errorMessage = error instanceof Error ? error.message : String(error);
    } finally {
      this.busy = false;
    }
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
    if (this.replay !== undefined) {
      return html`<section class="stack">
        <h1>${this.t("play.missed")}</h1>
        <locklearn-replay-cards
          .hass=${this.hass}
          .items=${this.replay}
          .aid=${this.reading}
          .readings=${this.reading.state}
          @locklearn-replay-done=${() => (this.replay = undefined)}
        ></locklearn-replay-cards>
      </section>`;
    }
    if (this.run === undefined) return this.renderHub();
    if (this.result !== undefined) return this.renderResult(this.run, this.result);
    return html`<section>
      <h1>${this.t(`play.${this.run.game}.name`)}</h1>
      ${keyed(
        this.run.number,
        html`<locklearn-game-board
          .hass=${this.hass}
          .items=${this.itemsFor(this.run.game)}
          .aid=${this.reading}
          .readings=${this.reading.state}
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
    const games = gamesFor(this.items ?? []);
    const none = !loading && !games.some((game) => this.playable(game));
    // Only the games that suit the cards of this Track, and drawing where there are signs.
    const drawing =
      tracks.find((track) => track.track_id === this.trackId)?.has_drawing !== false;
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
              ${none ? nothing : games.map((game) => this.renderGame(game))}
              ${drawing ? this.renderCalligraphy() : nothing}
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
    // Sentences say nothing at a glance.
    if (game === "answers") return nothing;
    const items = this.itemsFor(game);
    const shown =
      game === "twins" ? (twinPairs(items)[0] ?? []) : items.slice(0, game === "karuta" ? 3 : 1);
    return html`<div class="face" aria-hidden="true">
      ${shown.map((item) => contentText(item.sign.text, item.sign.language))}
      ${shown.length > 0 && game === "typing" ? html`<span>${shown[0].clue.text}</span>` : nothing}
      ${shown.length > 0 && game === "pictures"
        ? html`<span>${pictureContent(shown[0].clue.text)}</span>`
        : nothing}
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
    const flawless =
      result.duel === undefined && result.missed.length === 0 && result.score >= FLAWLESS_FROM;
    const victory =
      result.record ||
      flawless ||
      (this.pace === "sprint" && result.time !== undefined) ||
      (result.duel !== undefined && winner !== 0);
    return html`<section class="stack">
      ${victory ? renderConfetti() : nothing}
      <ll-card class="enter" lit>
        <div class="setup">
          ${result.score === 0 ? nothing : renderCelebration()}
          <h2 class="center ${victory ? "record" : ""}">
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
                    <strong
                      >${this.reading.text(item.sign.text, item.sign.language, item.clue.language)}</strong
                    >
                    <span
                      >${this.reading.text(item.clue.text, item.clue.language, item.sign.language)}</span
                    >
                  </li>`,
                )}
              </ul>
              <div class="actions">
                <ll-button @click=${() => (this.replay = result.missed)}
                  >${this.t("play.replay")}</ll-button
                >
                ${this.due === 0
                  ? nothing
                  : html`<ll-button
                      ?disabled=${this.busy}
                      @click=${() => void this.review(result.missed)}
                      >${this.t("play.review", { n: this.due })}</ll-button
                    >`}
              </div>
              <p class="muted">${this.t(this.due === 0 ? "play.replayHelp" : "play.reviewHelp")}</p>
              ${this.errorMessage
                ? html`<p class="error" role="alert">${this.errorMessage}</p>`
                : nothing}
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
