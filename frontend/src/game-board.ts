import { LitElement, css, html, nothing } from "lit";
import { property, query, state } from "lit/decorators.js";
import { keyed } from "lit/directives/keyed.js";

import {
  LIGHTS,
  SPRINT_GOAL,
  SPRINT_PENALTY,
  formatTime,
  nextItem,
  pickDistinct,
  secondsFor,
  twinPairs,
  typedMatches,
  type GameItem,
  type GameName,
  type Pace,
} from "./games-model";
import { interfaceLanguage, translate, type UiLanguage } from "./i18n";
import { ICONS } from "./icons";
import { scriptOf, shuffled } from "./practice-model";
import type { HomeAssistantLike, PracticeText, ReadingAidState } from "./protocol";
import type { ReadingAid } from "./reading-aid";
import { fillText, pictureContent, renderSparks, sessionStyles, type Translate } from "./session-ui";

export interface GameOverDetail {
  score: number;
  /** Items missed at least once, most missed first. */
  missed: GameItem[];
  /** Points of the two players of a duel. */
  duel?: readonly [number, number];
  /** Seconds of a sprint that reached its goal, penalties included. */
  time?: number;
}

const MAT_SIZE = 12;
const CHILD_MAT_SIZE = 6;
/** Whole answers take longer to read than signs. */
const ANSWERS_SIZE = 6;
const CHILD_ANSWERS_SIZE = 4;
const ANSWERS_WRONG_PAUSE_MS = 4000;
const RIGHT_PAUSE_MS = 450;
const WRONG_PAUSE_MS = 2200;
/** Time to read a correction when the player chose to go fast. */
const FAST_WRONG_PAUSE_MS = 1500;

/** One run of one game. It ends by itself when the lights are out, or on request. */
export class LockLearnGameBoard extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistantLike;
  @property({ attribute: false }) items: readonly GameItem[] = [];
  @property({ attribute: false }) aid!: ReadingAid;
  /** Same content as in `aid`: draws again when the readings arrive. */
  @property({ attribute: false }) readings?: ReadingAidState;
  @property() game: GameName = "karuta";
  @property() pace: Pace = "calm";
  @property({ type: Boolean }) child = false;
  /** Karuta for two people around one screen. */
  @property({ type: Boolean }) duel = false;

  @state() private score = 0;
  @state() private lights = LIGHTS;
  @state() private asked?: GameItem;
  /** Signs on screen: the Karuta mat, or the two twins. */
  @state() private choices: GameItem[] = [];
  /** Cards that left the Karuta mat. Their place stays empty, as on a real one. */
  @state() private taken: ReadonlySet<string> = new Set();
  /** Right answers in a row. */
  @state() private streak = 0;
  private deal = 0;
  /** What was just answered; undefined while a question is open. */
  @state() private outcome?: { right: boolean; chosen?: string; player?: 0 | 1 };
  @state() private typed = "";
  @state() private question = 0;
  @state() private points: readonly [number, number] = [0, 0];

  @query("input") private field!: HTMLInputElement | null;
  @query(".clock") private clock!: HTMLElement | null;

  private misses = new Map<string, number>();
  private timer?: ReturnType<typeof setTimeout>;
  /** Milliseconds spent answering: pauses between questions are not counted. */
  private spent = 0;
  private askedAt = 0;
  private frame = 0;

  static styles = [
    sessionStyles,
    css`
      :host {
        max-width: none;
        user-select: none;
        -webkit-user-select: none;
      }
      .top,
      .lights {
        display: flex;
        align-items: center;
        gap: var(--ll-space-3);
      }
      .top {
        min-height: 48px;
        justify-content: space-between;
      }
      .score {
        font: 700 var(--ll-text-title) / 1 var(--ll-font-display);
      }
      .clock {
        font-variant-numeric: tabular-nums;
      }
      .lights i {
        width: 14px;
        height: 14px;
        border-radius: 50%;
        background: var(--ll-tick);
        box-shadow: 0 0 10px var(--ll-tick);
        transition: all var(--ll-motion-enter);
      }
      .lights i.out {
        background: var(--ll-tick-off);
        box-shadow: none;
        transform: scale(0.7);
      }
      .time {
        height: 6px;
        overflow: hidden;
        border-radius: 3px;
        background: var(--ll-tick-off);
      }
      .time i {
        display: block;
        height: 100%;
        background: var(--ll-tick);
        transform-origin: left;
        /* The time left is information: it stays under reduced motion. */
        animation: spend var(--seconds) linear forwards;
      }
      .time.stopped i {
        animation-play-state: paused;
      }
      @keyframes spend {
        to {
          transform: scaleX(0);
        }
      }
      .call {
        display: grid;
        place-items: center;
        gap: var(--ll-space-2);
        min-height: 76px;
        text-align: center;
      }
      .call strong {
        font: 700 var(--ll-text-hero) / 1.2 var(--ll-font-display);
        animation: reveal var(--ll-motion-enter) var(--ll-ease) backwards;
      }
      .call .image {
        font-size: 5rem;
      }
      .mat {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(min(92px, 28%), 1fr));
        gap: var(--ll-space-2);
      }
      .mat.answers {
        grid-template-columns: repeat(auto-fill, minmax(min(240px, 100%), 1fr));
      }
      .answers .sign,
      .answers .sign.long {
        min-height: 64px;
        font-size: var(--ll-text-body, 1rem);
        line-height: 1.35;
        overflow-wrap: anywhere;
      }
      .call strong.sentence {
        font-size: var(--ll-text-lead);
      }
      .twins {
        grid-template-columns: 1fr 1fr;
        gap: var(--ll-space-4);
      }
      .sign {
        display: grid;
        place-items: center;
        min-height: 92px;
        padding: var(--ll-space-2);
        border: 1px solid var(--ll-edge);
        border-radius: var(--ll-radius-control);
        color: var(--ll-glyph, var(--ll-text));
        background: var(--ll-raised);
        font: 400 2.25rem/1.15 var(--ll-font-ui);
        cursor: pointer;
        touch-action: manipulation;
        animation: deal var(--ll-motion-enter) var(--ll-ease) backwards;
        animation-delay: calc(var(--i, 0) * var(--ll-motion-fast) / 6);
      }
      .sign.long {
        font-size: 1.5rem;
      }
      .twins .sign {
        min-height: min(44vw, 240px);
        font-size: min(22vw, 7rem);
      }
      .twins .sign.long {
        font-size: min(11vw, 3.5rem);
      }
      /* A touch screen keeps the last card touched "hovered": it would stay marked. */
      @media (hover: hover) {
        .sign:hover:enabled {
          border-color: var(--ll-lamp-text);
        }
      }
      .sign:focus-visible {
        outline: 3px solid var(--ll-lamp-text);
        outline-offset: 2px;
      }
      .sign:disabled {
        cursor: default;
      }
      .sign.good {
        border-color: var(--ll-ok);
        animation: taken var(--ll-motion-reward) var(--ll-ease) forwards;
      }
      .twins .sign.good,
      .sign.show {
        border-color: var(--ll-ok);
        animation: glow var(--ll-motion-reward) var(--ll-ease);
      }
      .sign.bad {
        border-color: var(--ll-ko);
        animation: shake calc(var(--ll-motion-reward) * 0.6) ease-in-out;
      }
      .sign.away {
        border-color: var(--ll-ok);
        pointer-events: none;
        position: relative;
        z-index: 3;
        animation: fly var(--ll-motion-flight) linear forwards;
      }
      .score {
        display: inline-block;
        transform-origin: left center;
      }
      .score.bump {
        animation: bump calc(var(--ll-motion-reward) * 0.6) var(--ll-ease);
      }
      .falling {
        display: grid;
        place-items: center;
        min-height: 180px;
        font-size: min(24vw, 6.5rem);
      }
      .falling.long {
        font-size: min(14vw, 4rem);
      }
      .falling.good {
        color: var(--ll-ok);
        animation: taken var(--ll-motion-reward) var(--ll-ease) forwards;
      }
      input.typed {
        text-align: center;
        font-size: var(--ll-text-title);
      }
      .lesson {
        min-height: 3.2em;
        text-align: center;
      }
      .lesson b {
        color: var(--ll-ok);
      }
      .flipped {
        transform: rotate(180deg);
      }
      .duel .sign {
        min-height: 64px;
        font-size: 1.6rem;
      }
      @keyframes deal {
        from {
          opacity: 0;
          transform: translateY(18px) scale(0.9);
        }
      }
      /* A short lift, then a long flight over the other cards, which do not move. It
         only fades near the end: a card that fades at once does not seem to fly. */
      @keyframes fly {
        0% {
          animation-timing-function: ease-out;
        }
        18% {
          transform: translateY(-6px) scale(1.1);
          animation-timing-function: cubic-bezier(0.45, 0.05, 0.55, 0.95);
        }
        70% {
          opacity: 1;
        }
        100% {
          opacity: 0;
          transform: translateY(-260px) scale(0.55) rotate(14deg);
          visibility: hidden;
        }
      }
      @keyframes bump {
        40% {
          color: var(--ll-ok);
          transform: scale(1.5);
        }
      }
      @keyframes taken {
        40% {
          opacity: 1;
          transform: scale(1.12);
        }
        to {
          opacity: 0;
          transform: translateY(-40px) scale(0.6);
        }
      }
    `,
  ];

  protected willUpdate(): void {
    if (this.asked === undefined && this.items.length > 0) this.ask();
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    clearTimeout(this.timer);
    cancelAnimationFrame(this.frame);
  }

  /** Ends the run and gives its result; also what the "Stop" button does. */
  end(): void {
    clearTimeout(this.timer);
    cancelAnimationFrame(this.frame);
    const missed = this.items
      .filter((item) => this.misses.has(item.id))
      .sort((one, other) => (this.misses.get(other.id) ?? 0) - (this.misses.get(one.id) ?? 0));
    this.dispatchEvent(
      new CustomEvent<GameOverDetail>("locklearn-game-over", {
        detail: {
          score: this.score,
          missed,
          ...(this.duel ? { duel: this.points } : {}),
          ...(this.sprint && this.score >= SPRINT_GOAL ? { time: this.spent / 1000 } : {}),
        },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private locale(): UiLanguage {
    return interfaceLanguage(this.hass);
  }

  private readonly t: Translate = (key, values) =>
    fillText(translate(this.locale(), key), values);

  /** Karuta, called by a reading or by a picture. */
  private get onMat(): boolean {
    return this.game === "karuta" || this.game === "pictures" || this.game === "answers";
  }

  private get timed(): boolean {
    return this.pace === "timed" && !this.duel;
  }

  private get sprint(): boolean {
    return this.pace === "sprint" && !this.duel;
  }

  /** The running time, drawn frame by frame while a question is open. */
  private readonly runClock = (): void => {
    if (this.outcome !== undefined) return;
    if (this.clock !== null) {
      const elapsed = this.spent + performance.now() - this.askedAt;
      this.clock.textContent = formatTime(elapsed / 1000, this.locale());
    }
    this.frame = requestAnimationFrame(this.runClock);
  };

  private ask(): void {
    this.outcome = undefined;
    this.typed = "";
    this.question += 1;
    const previous = this.asked?.id;
    if (this.game === "twins") {
      const pairs = twinPairs(this.items);
      const fresh = pairs.filter((pair) => !pair.some((item) => item.id === previous));
      const usable = fresh.length > 0 ? fresh : pairs;
      const target = nextItem([...new Set(usable.flat())], this.misses, undefined);
      const pair = shuffled(usable.filter((entry) => entry.includes(target)))[0];
      this.asked = target;
      this.choices = shuffled(pair);
    } else if (this.onMat) {
      if (this.left().length === 0) {
        this.deal += 1;
        this.taken = new Set();
        this.choices = pickDistinct(this.items, this.matSize());
      }
      this.asked = nextItem(this.left(), this.misses, undefined);
    } else {
      this.asked = nextItem(this.items, this.misses, previous);
      void this.updateComplete.then(() => this.field?.focus());
    }
    this.askedAt = performance.now();
    if (this.sprint) {
      cancelAnimationFrame(this.frame);
      this.frame = requestAnimationFrame(this.runClock);
    }
    this.startTimer();
  }

  private matSize(): number {
    if (this.game === "answers") return this.child ? CHILD_ANSWERS_SIZE : ANSWERS_SIZE;
    return this.child || this.duel ? CHILD_MAT_SIZE : MAT_SIZE;
  }

  private left(): GameItem[] {
    return this.choices.filter((item) => !this.taken.has(item.id));
  }

  private startTimer(): void {
    clearTimeout(this.timer);
    if (!this.timed) return;
    const seconds = secondsFor(this.game, this.score, this.child);
    this.timer = setTimeout(() => {
      // Nobody answers on a hidden page: the question waits.
      if (document.hidden) {
        this.question += 1;
        this.startTimer();
      } else {
        this.settle(false);
      }
    }, seconds * 1000);
  }

  private choose(item: GameItem, player?: 0 | 1): void {
    if (this.outcome !== undefined || this.asked === undefined) return;
    this.settle(item.id === this.asked.id, item.id, player);
  }

  private settle(right: boolean, chosen?: string, player?: 0 | 1): void {
    const asked = this.asked;
    if (asked === undefined || this.outcome !== undefined) return;
    clearTimeout(this.timer);
    this.spent += performance.now() - this.askedAt + (right ? 0 : SPRINT_PENALTY * 1000);
    this.outcome = { right, chosen, player };
    this.streak = right ? this.streak + 1 : 0;
    // A right card flies at once; a missed one stays to be looked at.
    if (right && this.onMat) this.taken = new Set([...this.taken, asked.id]);
    if (right) {
      this.score += 1;
    } else {
      for (const id of new Set([asked.id, chosen ?? asked.id])) {
        this.misses.set(id, (this.misses.get(id) ?? 0) + 1);
      }
      if (this.timed) this.lights -= 1;
    }
    if (player !== undefined) {
      // A wrong hand gives the point to the other player, as on a real mat.
      const winner = right ? player : player === 0 ? 1 : 0;
      this.points = winner === 0 ? [this.points[0] + 1, this.points[1]] : [this.points[0], this.points[1] + 1];
    }
    this.timer = setTimeout(
      () => {
        if (this.onMat && (right || this.duel || this.pace !== "calm")) {
          this.taken = new Set([...this.taken, asked.id]);
        }
        const over =
          (this.timed && this.lights === 0) || (this.sprint && this.score >= SPRINT_GOAL);
        const matDone = this.duel && this.left().length === 0;
        if (over || matDone) this.end();
        else this.ask();
      },
      right
        ? RIGHT_PAUSE_MS
        : this.game === "answers"
          ? ANSWERS_WRONG_PAUSE_MS
        : this.pace === "calm" || this.duel
          ? WRONG_PAUSE_MS
          : FAST_WRONG_PAUSE_MS,
    );
  }

  protected render() {
    const asked = this.asked;
    if (asked === undefined) return nothing;
    const outcome = this.outcome;
    return html`<div class="stack ${this.duel ? "duel" : ""}">
      ${this.duel
        ? html`<div class="flipped">${this.renderSide(asked, 1)}</div>
            <div class="flipped" aria-hidden="true">${this.renderCall(asked)}</div>
            ${this.renderCall(asked)} ${this.renderSide(asked, 0)}
            <div class="actions">
              <ll-button variant="quiet" @click=${() => this.end()}>${this.t("play.stop")}</ll-button>
            </div>`
        : html`<div class="top">
              <span role="status" aria-label=${this.t("play.score", { n: this.score })}
                >${keyed(
                  this.score,
                  html`<span class="score ${this.score > 0 ? "bump" : ""}"
                    >${this.sprint ? `${this.score} / ${SPRINT_GOAL}` : this.score}</span
                  >`,
                )}</span
              >
              ${this.timed ? this.renderLights() : nothing}
              ${this.sprint ? html`<span class="clock" aria-hidden="true"></span>` : nothing}
              <ll-button variant="quiet" @click=${() => this.end()}>${this.t("play.stop")}</ll-button>
            </div>
            ${this.timed
              ? keyed(
                  this.question,
                  html`<div class="time ${outcome === undefined ? "" : "stopped"}" aria-hidden="true">
                    <i style="--seconds: ${secondsFor(this.game, this.score, this.child)}s"></i>
                  </div>`,
                )
              : nothing}
            ${this.game === "typing" ? this.renderTyping(asked) : this.renderChoice(asked)}
            <p class="lesson" aria-live="polite">${this.renderLesson(asked)}</p>`}
    </div>`;
  }

  private renderLights() {
    return html`<span
      class="lights"
      role="img"
      aria-label=${this.t("play.lights", { n: this.lights })}
    >
      ${Array.from(
        { length: LIGHTS },
        (_unused, index) => html`<i class=${index < this.lights ? "" : "out"}></i>`,
      )}
    </span>`;
  }

  /** A side of a card, with its reading unless it gives the other side away. */
  private reading(text: PracticeText, other: PracticeText) {
    return this.aid.text(text.text, text.language, other.language);
  }

  /** The reading that is called, with the script when it tells two signs apart. */
  private renderCall(asked: GameItem) {
    const script = scriptOf(asked.sign.text);
    return html`<div class="call" aria-live="polite">
      ${keyed(this.question, html`<strong class=${this.game === "pictures" ? "image" : this.game === "answers" ? "sentence" : ""}>${this.game === "pictures" ? pictureContent(asked.clue.text) : this.reading(asked.clue, asked.sign)}</strong>`)}
      ${this.game === "pictures" || script === null || script === "Hani"
        ? nothing
        : html`<ll-chip>${this.t(`draw.script.${script}`)}</ll-chip>`}
    </div>`;
  }

  private renderChoice(asked: GameItem) {
    return html`${this.renderCall(asked)}
      <div
        class="mat ${this.game === "twins" || this.game === "answers" ? this.game : ""}"
        role="group"
        aria-label=${this.t(`play.${this.game}.ask`)}
      >
        ${this.renderSigns(asked)}
      </div>`;
  }

  private renderSide(asked: GameItem, player: 0 | 1) {
    return html`<div class="setup">
      <div
        class="mat"
        role="group"
        aria-label=${this.t("play.player", { n: player + 1, points: this.points[player] })}
      >
        ${this.renderSigns(asked, player)}
      </div>
      <div class="top"><span>${this.t("play.player", { n: player + 1, points: this.points[player] })}</span></div>
    </div>`;
  }

  private renderSigns(asked: GameItem, player?: 0 | 1) {
    const outcome = this.outcome;
    return this.choices.map((item, index) => {
      const away = this.taken.has(item.id);
      const mine = player === undefined || outcome?.player === player;
      const tone =
        away
          ? "away"
          : outcome === undefined
          ? ""
          : item.id === asked.id
            ? outcome.right
              ? "good"
              : "show"
            : item.id === outcome.chosen && mine
              ? "bad"
              : "";
      return keyed(
        `${item.id}-${this.game === "twins" ? this.question : this.deal}`,
        html`<button
          class="sign ${tone} ${[...item.sign.text].length > 2 ? "long" : ""}"
          style="--i: ${index}"
          ?disabled=${away || outcome !== undefined}
          aria-hidden=${away ? "true" : nothing}
          @click=${() => this.choose(item, player)}
        >
          ${this.reading(item.sign, item.clue)}
        </button>`,
      );
    });
  }

  private renderTyping(asked: GameItem) {
    const outcome = this.outcome;
    return html`${keyed(
        this.question,
        html`<div
          class="falling enter ${outcome?.right ? "good" : ""} ${[...asked.sign.text].length > 2
            ? "long"
            : ""}"
        >
          ${this.reading(asked.sign, asked.clue)}
        </div>`,
      )}
      <form
        class="setup"
        @submit=${(event: Event) => {
          event.preventDefault();
          if (this.typed.trim() !== "") this.settle(typedMatches(this.typed, asked));
        }}
      >
        <label class="field">
          <span>${this.t("play.typing.ask")}</span>
          <input
            class="typed"
            type="text"
            autocomplete="off"
            autocapitalize="off"
            autocorrect="off"
            spellcheck="false"
            enterkeyhint="done"
            .value=${this.typed}
            ?readonly=${outcome !== undefined}
            @input=${(event: InputEvent) => {
              if (this.outcome !== undefined) return;
              this.typed = (event.target as HTMLInputElement).value;
              // A complete right answer needs no Enter; an input method may still be open.
              if (!event.isComposing && typedMatches(this.typed, asked)) this.settle(true);
            }}
          />
        </label>
        ${this.timed
          ? nothing
          : html`<div class="actions">
              <ll-button ?disabled=${outcome !== undefined} @click=${() => this.settle(false)}
                >${this.t("play.typing.show")}</ll-button
              >
            </div>`}
      </form>`;
  }

  /** A mistake is explained by the contrast, not only counted. */
  private renderLesson(asked: GameItem) {
    const outcome = this.outcome;
    if (outcome === undefined || outcome.right) {
      if (!outcome?.right) return nothing;
      return this.streak >= 5 && this.streak % 5 === 0
        ? html`<span class="streak">${this.t("play.streak", { n: this.streak })}</span>`
        : html`<span class="success" role="img" aria-label=${this.t("play.right")}
            >${ICONS.check}${renderSparks()}</span
          >`;
    }
    const other = this.choices.find(
      (item) => item.id === outcome.chosen && item.id !== asked.id,
    );
    if (this.game === "answers") {
      return html`${asked.clue.text}<br /><b>${asked.sign.text}</b>`;
    }
    const line = (item: GameItem) =>
      html`${this.reading(item.sign, item.clue)} = ${this.reading(item.clue, item.sign)}`;
    return html`<b>${line(asked)}</b>${other ? html`<br />${line(other)}` : nothing}`;
  }
}

if (
  globalThis.customElements !== undefined &&
  customElements.get("locklearn-game-board") === undefined
) {
  customElements.define("locklearn-game-board", LockLearnGameBoard);
}

declare global {
  interface HTMLElementTagNameMap {
    "locklearn-game-board": LockLearnGameBoard;
  }
}
