import { LitElement, css, html, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import { keyed } from "lit/directives/keyed.js";

import "./draw-practice";
import type { DrawingGrade } from "./draw-model";
import type { DrawMode, DrawnEventDetail } from "./draw-practice";
import { pictureOf } from "./illustrations";
import { interfaceLanguage, translate, type UiLanguage } from "./i18n";
import { drawingRun, maskedWord, scriptOf } from "./practice-model";
import {
  drawableCharacters,
  type DashboardResponse,
  type DashboardTrack,
  type DrawableCharacter,
  type HomeAssistantLike,
  type VisibleProfile,
} from "./protocol";
import {
  contentText,
  fillText,
  renderCelebration,
  renderConfetti,
  renderPicture,
  renderChoices,
  renderCockpit,
  sessionStyles,
  trackLabel,
  type Translate,
} from "./session-ui";

/** Writing practice: choose a character or a run, then draw (UX-R.8). */
export class LockLearnDrawView extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistantLike;
  @property({ attribute: false }) profile?: VisibleProfile;
  @property({ attribute: false }) dashboard?: DashboardResponse;

  @state() private trackId = "";
  @state() private characters?: DrawableCharacter[];
  @state() private mode: DrawMode = "guided";
  @state() private run: DrawableCharacter[] = [];
  @state() private position = 0;
  @state() private grades: ReadonlyMap<string, DrawingGrade> = new Map();
  @state() private errorMessage = "";

  private generation = 0;
  private announced = false;

  static styles = [
    sessionStyles,
    css`
      .glyphs {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(56px, 1fr));
        gap: var(--ll-space-2);
        margin: 0;
        padding: 0;
        list-style: none;
      }
      .glyph {
        width: 100%;
        aspect-ratio: 1;
        border: 1px solid var(--ll-edge);
        border-radius: var(--ll-radius-control);
        color: var(--ll-text);
        background: var(--ll-raised);
        font: 400 1.75rem/1 var(--ll-font-ui);
        cursor: pointer;
        transition: transform var(--ll-motion-fast) var(--ll-ease);
      }
      @media (hover: hover) {
        .glyph:hover {
          border-color: var(--ll-lamp-text);
          transform: translateY(-2px);
        }
      }
      .picture {
        font-size: 3rem;
      }
      .glyph:focus-visible {
        outline: 3px solid var(--ll-lamp-text);
        outline-offset: 2px;
      }
      .clue {
        display: flex;
        flex-wrap: wrap;
        align-items: baseline;
        gap: var(--ll-space-2) var(--ll-space-4);
        font-size: var(--ll-text-title);
      }
    `,
  ];

  protected willUpdate(changed: Map<PropertyKey, unknown>): void {
    const previous = changed.get("profile") as VisibleProfile | undefined;
    const otherProfile =
      changed.has("profile") && previous?.profile_id !== this.profile?.profile_id;
    const tracks = this.tracks();
    if (otherProfile || !tracks.some((track) => track.track_id === this.trackId)) {
      const next = tracks[0]?.track_id ?? "";
      if (otherProfile || next !== this.trackId) this.selectTrack(next);
    }
  }

  protected updated(): void {
    const running = this.run.length > 0 && this.position < this.run.length;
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

  private tracks(): DashboardTrack[] {
    return (this.dashboard?.tracks ?? []).filter((track) => track.has_drawing !== false);
  }

  private selectTrack(trackId: string): void {
    this.trackId = trackId;
    this.characters = undefined;
    this.run = [];
    this.errorMessage = "";
    void this.load();
  }

  private async load(): Promise<void> {
    if (this.hass === undefined || this.profile === undefined || this.trackId === "") return;
    const generation = ++this.generation;
    try {
      const characters = await drawableCharacters(
        this.hass,
        this.profile.profile_id,
        this.trackId,
      );
      if (generation === this.generation) this.characters = characters;
    } catch (error) {
      if (generation === this.generation) {
        this.errorMessage = error instanceof Error ? error.message : String(error);
      }
    }
  }

  private start(run: DrawableCharacter[]): void {
    this.run = run;
    this.position = 0;
    this.grades = new Map();
  }

  private locale(): UiLanguage {
    return interfaceLanguage(this.hass);
  }

  private readonly t: Translate = (key, values) =>
    fillText(translate(this.locale(), key), values);

  protected render() {
    if (this.position < this.run.length) return this.renderDrawing(this.run[this.position]);
    if (this.run.length > 0) return this.renderEnd();
    return this.renderSetup();
  }

  private renderSetup() {
    const tracks = this.tracks();
    const characters = this.characters ?? [];
    const seen = characters.filter((entry) => entry.seen);
    const others = characters.filter((entry) => !entry.seen);
    return html`<section class="stack">
      <h1>${this.t("draw.title")}</h1>
      <ll-card lit>
        <div class="setup">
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
          <h2 role="status">
            ${this.trackId === ""
              ? this.t("dashboard.noTracks")
              : this.characters === undefined
                ? this.t("common.loading")
                : characters.length === 0
                  ? this.t("draw.nothing")
                  : this.t("draw.ready")}
          </h2>
          ${this.errorMessage
            ? html`<p class="error" role="alert">${this.errorMessage}</p>`
            : nothing}
          ${characters.length === 0
            ? nothing
            : html`${renderChoices<DrawMode>({
                  name: "draw-mode",
                  legend: this.t("draw.mode"),
                  choices: [
                    { value: "guided", label: this.t("draw.guided") },
                    { value: "memory", label: this.t("draw.memory") },
                  ],
                  value: this.mode,
                  onChange: (value) => (this.mode = value),
                })}
                <div class="actions">
                  <ll-button
                    variant="primary"
                    @click=${() => this.start(drawingRun(characters))}
                    >${this.t("draw.start")}</ll-button
                  >
                </div>
                <p class="muted">${this.t("draw.neverCounts")}</p>`}
        </div>
      </ll-card>
      ${this.renderGlyphs(this.t("draw.seen"), seen)}
      ${this.renderGlyphs(this.t("draw.toDiscover"), others)}
    </section>`;
  }

  private renderGlyphs(title: string, characters: readonly DrawableCharacter[]) {
    if (characters.length === 0) return nothing;
    return html`<section class="setup">
      <h2>${title}</h2>
      <ul class="glyphs">
        ${characters.map(
          (entry) => html`<li>
            <button
              class="glyph"
              aria-label=${this.t("draw.one", { character: entry.character })}
              @click=${() => this.start([entry])}
            >
              ${contentText(entry.character, entry.language)}
            </button>
          </li>`,
        )}
      </ul>
    </section>`;
  }

  private renderDrawing(entry: DrawableCharacter) {
    const graded = this.grades.has(entry.character);
    const last = this.position + 1 === this.run.length;
    return html`<section class="stack">
      ${renderCockpit({
        progress: {
          done: this.position + (graded ? 1 : 0),
          started: 0,
          total: this.run.length,
        },
        progressLabel: this.t("draw.progress"),
        leaveLabel: this.t("session.leave"),
        onLeave: () => (this.run = []),
      })}
      ${keyed(
        entry.character,
        html`<ll-card lit class="enter">
          <div class="question">
            ${this.renderQuestion(entry, graded)}
            <locklearn-draw-practice
              .hass=${this.hass}
              .profileId=${this.profile?.profile_id ?? ""}
              .character=${entry.character}
              .mode=${this.mode}
              @locklearn-drawn=${(event: CustomEvent<DrawnEventDetail>) => {
                // The first try is the honest one.
                if (this.grades.has(event.detail.character)) return;
                this.grades = new Map(this.grades).set(event.detail.character, event.detail.grade);
              }}
            >
              <ll-button
                variant=${graded ? "primary" : "quiet"}
                @click=${() => (this.position += 1)}
                >${this.t(graded ? (last ? "draw.finish" : "draw.next") : "draw.skip")}</ll-button
              >
            </locklearn-draw-practice>
          </div>
        </ll-card>`,
      )}
    </section>`;
  }

  /** From memory the sign stays hidden until it is drawn: only its clue shows. */
  private renderQuestion(entry: DrawableCharacter, graded: boolean) {
    const word = entry.words[0];
    const script = scriptOf(entry.character);
    const hidden = this.mode === "memory" && !graded;
    const shown =
      word === undefined
        ? entry.character
        : hidden
          ? maskedWord(word.text, entry.character)
          : word.text;
    return html`
      <h2 class="ask">
        ${this.t(this.mode === "memory" ? "draw.askMemory" : "draw.askGuided")}
        ${script === null ? nothing : html`<ll-chip>${this.t(`draw.script.${script}`)}</ll-chip>`}
      </h2>
      ${renderPicture(
        // The picture says the word on screen, not another word with this character.
        pictureOf({ text: word?.text ?? entry.character, language: entry.language }),
      )}
      <p class="clue">
        ${shown === null ? nothing : html`<strong>${contentText(shown, entry.language)}</strong>`}
        ${word === undefined ? nothing : contentText(word.clue.text, word.clue.language)}
      </p>
    `;
  }

  private renderEnd() {
    const drawn = this.run.filter((entry) => this.grades.has(entry.character));
    const again = this.run.filter((entry) =>
      ["C", "D"].includes(this.grades.get(entry.character) ?? "D"),
    );
    const perfect = drawn.length > 1 && drawn.every((entry) => this.grades.get(entry.character) === "A");
    return html`<section class="stack">
      ${perfect ? renderConfetti() : nothing}
      <ll-card class="enter">
        <div class="setup">
          ${drawn.length === 0 ? nothing : renderCelebration()}
          <h2>${this.t(drawn.length === 0 ? "draw.endNothing" : "draw.end")}</h2>
          <ul class="options">
            ${drawn.map(
              (entry) => html`<li class="option">
                <span>${contentText(entry.character, entry.language)}</span>
                <strong>${this.grades.get(entry.character)}</strong>
              </li>`,
            )}
          </ul>
          <div class="actions">
            ${again.length === 0
              ? nothing
              : html`<ll-button variant="primary" @click=${() => this.start(again)}
                  >${this.t("draw.redo", { n: again.length })}</ll-button
                >`}
            <ll-button
              variant=${again.length === 0 ? "primary" : "secondary"}
              @click=${() => {
                this.run = [];
              }}
              >${this.t("draw.back")}</ll-button
            >
          </div>
        </div>
      </ll-card>
    </section>`;
  }
}

if (
  globalThis.customElements !== undefined &&
  customElements.get("locklearn-draw-view") === undefined
) {
  customElements.define("locklearn-draw-view", LockLearnDrawView);
}

declare global {
  interface HTMLElementTagNameMap {
    "locklearn-draw-view": LockLearnDrawView;
  }
}
