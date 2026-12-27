import { LitElement, css, html, nothing, type PropertyValues, type TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";

import { interactiveAccessibilityStyles } from "./content-renderer";
import "./design-system";
import { languageFallback, translate, type TranslationKey, type UiLanguage } from "./i18n";
import {
  describeSetting,
  formatDate,
  questionsToAsk,
  shownSettings,
  visibleQuestions,
  wordingKey,
} from "./orientation-model";
import {
  applyOrientation,
  getOrientation,
  previewOrientation,
  type HomeAssistantLike,
  type OrientationAnswers,
  type OrientationPreview,
  type OrientationQuestion,
  type OrientationSetting,
  type OrientationState,
  type VisibleProfile,
} from "./protocol";

type Mode = "overview" | "ask" | "review";

function messageOf(error: unknown): string {
  if (typeof error === "object" && error !== null && "message" in error) {
    return String(error.message);
  }
  return String(error);
}

/** "My learning": the questionnaire, its answers and what they change (ADR-0062). */
export class LockLearnOrientationView extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistantLike;
  @property({ attribute: false }) profile?: VisibleProfile;

  @state() private data?: OrientationState;
  @state() private mode: Mode = "overview";
  @state() private answers: OrientationAnswers = {};
  @state() private step = 0;
  /** The question being changed, or null for the whole questionnaire. */
  @state() private only: string | null = null;
  @state() private preview?: OrientationPreview;
  @state() private replace: ReadonlySet<string> = new Set();
  @state() private busy = false;
  @state() private errorMessage = "";
  @state() private notice = "";

  private generation = 0;
  private focusHeading = false;

  static styles = [
    interactiveAccessibilityStyles,
    css`
      :host {
        display: block;
        max-width: 720px;
        margin-inline: auto;
        color: var(--ll-text);
        font-family: var(--ll-font-ui);
      }
      h1,
      h2 {
        margin: 0;
        font-family: var(--ll-font-display);
      }
      h1 {
        font-size: var(--ll-text-hero);
        line-height: 1.15;
      }
      h2 {
        font-size: var(--ll-text-title);
      }
      h1:focus {
        outline: none;
      }
      p {
        margin: 0;
        line-height: 1.5;
      }
      .stack {
        display: grid;
        gap: var(--ll-space-4);
      }
      .muted {
        color: var(--ll-muted);
        font-size: var(--ll-text-small);
      }
      .error {
        color: var(--ll-ko);
      }
      .actions {
        display: flex;
        flex-wrap: wrap;
        gap: var(--ll-space-3);
      }
      fieldset {
        display: grid;
        gap: var(--ll-space-3);
        margin: 0;
        padding: 0;
        border: 0;
      }
      .choice {
        display: flex;
        align-items: center;
        gap: var(--ll-space-3);
        min-height: 56px;
        padding: var(--ll-space-2) var(--ll-space-4);
        border: 1px solid var(--ll-edge);
        border-radius: var(--ll-radius-control);
        background: var(--ll-surface);
        cursor: pointer;
      }
      .choice:has(input:checked) {
        border-color: var(--ll-lamp-text);
        background: var(--ll-raised);
      }
      input[type="radio"],
      input[type="checkbox"] {
        flex: none;
        width: 20px;
        height: 20px;
        accent-color: var(--ll-lamp);
      }
      input[type="date"] {
        box-sizing: border-box;
        width: 100%;
        min-height: 52px;
        padding: var(--ll-space-2) var(--ll-space-4);
        border: 1px solid var(--ll-edge);
        border-radius: var(--ll-radius-control);
        color: var(--ll-text);
        background: var(--ll-surface);
        font: inherit;
      }
      .row {
        display: flex;
        align-items: start;
        justify-content: space-between;
        gap: var(--ll-space-3);
      }
      .row > div {
        min-width: 0;
      }
      .row > ll-button {
        flex: none;
      }
      ll-card .muted,
      ll-card .actions {
        margin-top: var(--ll-space-3);
      }
      .answer {
        margin-top: var(--ll-space-1);
        font-weight: 700;
      }
      .entry + .entry {
        margin-top: var(--ll-space-4);
        padding-top: var(--ll-space-4);
        border-top: 1px solid var(--ll-line);
      }
      .entry h2 {
        color: var(--ll-muted);
        font-family: var(--ll-font-ui);
        font-size: var(--ll-text-small);
        font-weight: 400;
      }
      .entry ul {
        margin-top: var(--ll-space-2);
        color: var(--ll-muted);
        font-size: var(--ll-text-small);
      }
      li::first-letter {
        text-transform: uppercase;
      }
      .entry .muted,
      .entry .actions {
        margin-top: var(--ll-space-2);
      }
      ul {
        display: grid;
        gap: var(--ll-space-2);
        margin: var(--ll-space-3) 0 0;
        padding: 0;
        list-style: none;
      }
      li {
        line-height: 1.5;
      }
      li label {
        display: flex;
        align-items: center;
        gap: var(--ll-space-2);
        min-height: 44px;
      }
    `,
  ];

  private locale(): UiLanguage {
    return languageFallback(
      this.hass?.locale?.language ?? this.hass?.language ?? globalThis.navigator?.language ?? "en",
    );
  }

  private readonly t = (key: TranslationKey): string => translate(this.locale(), key);

  private wording(key: string): string {
    return this.t(wordingKey(key, this.data?.child ?? false));
  }

  private canEdit(): boolean {
    return this.profile?.role === "owner";
  }

  protected willUpdate(changed: PropertyValues<this>): void {
    if (!changed.has("profile") && !changed.has("hass")) return;
    const previous = changed.get("profile");
    const sameProfile =
      !changed.has("profile") || previous?.profile_id === this.profile?.profile_id;
    if (sameProfile && this.generation > 0) return;
    this.data = undefined;
    this.notice = "";
    this.showOverview();
    void this.load();
  }

  protected updated(): void {
    if (!this.focusHeading) return;
    const heading = this.renderRoot.querySelector<HTMLElement>("h1");
    if (heading === null) return;
    this.focusHeading = false;
    heading.focus();
  }

  private async load(): Promise<void> {
    if (this.hass === undefined || this.profile === undefined) return;
    const generation = ++this.generation;
    this.errorMessage = "";
    try {
      const data = await getOrientation(this.hass, this.profile.profile_id);
      if (generation === this.generation) this.data = data;
    } catch (error) {
      if (generation === this.generation) this.errorMessage = messageOf(error);
    }
  }

  private showOverview(): void {
    this.mode = "overview";
    this.preview = undefined;
    this.only = null;
    this.step = 0;
    this.errorMessage = "";
  }

  private ask(only: string | null): void {
    this.answers = { ...this.data?.stored?.answers };
    this.only = only;
    this.step = 0;
    this.mode = "ask";
    this.notice = "";
    this.errorMessage = "";
    this.focusHeading = true;
  }

  private asked(): OrientationQuestion[] {
    return questionsToAsk(this.data?.questions ?? [], this.answers, this.only);
  }

  private setAnswer(question: string, value: string | undefined): void {
    const next = { ...this.answers };
    if (value === undefined || value === "") delete next[question];
    else next[question] = value;
    this.answers = next;
  }

  private back(): void {
    if (this.step === 0) this.showOverview();
    else this.step -= 1;
    this.focusHeading = true;
  }

  private async next(): Promise<void> {
    if (this.step + 1 < this.asked().length) {
      this.step += 1;
      this.focusHeading = true;
      return;
    }
    await this.review();
  }

  private async review(): Promise<void> {
    if (this.hass === undefined || this.profile === undefined || this.busy) return;
    const generation = this.generation;
    this.busy = true;
    this.errorMessage = "";
    try {
      const preview = await previewOrientation(
        this.hass,
        this.profile.profile_id,
        this.answers,
      );
      if (generation !== this.generation) return;
      this.preview = preview;
      this.replace = new Set();
      this.mode = "review";
      this.focusHeading = true;
    } catch (error) {
      if (generation === this.generation) this.errorMessage = messageOf(error);
    } finally {
      this.busy = false;
    }
  }

  private async apply(): Promise<void> {
    if (
      this.hass === undefined ||
      this.profile === undefined ||
      this.preview === undefined ||
      this.busy
    ) {
      return;
    }
    const generation = this.generation;
    this.busy = true;
    this.errorMessage = "";
    try {
      const data = await applyOrientation(
        this.hass,
        this.profile.profile_id,
        this.preview.answers,
        [...this.replace],
      );
      this.dispatchEvent(new CustomEvent("locklearn-refresh", { bubbles: true, composed: true }));
      if (generation !== this.generation) return;
      this.data = data;
      this.showOverview();
      this.notice = this.t("orientation.applied");
      this.focusHeading = true;
    } catch (error) {
      if (generation === this.generation) this.errorMessage = messageOf(error);
    } finally {
      this.busy = false;
    }
  }

  private toggleReplace(key: string, checked: boolean): void {
    const next = new Set(this.replace);
    if (checked) next.add(key);
    else next.delete(key);
    this.replace = next;
  }

  private openLevelTest(): void {
    this.dispatchEvent(
      new CustomEvent("locklearn-open-level-test", { bubbles: true, composed: true }),
    );
  }

  private answerText(question: OrientationQuestion, answers: OrientationAnswers): string {
    const answer = answers[question.id];
    if (answer === undefined) return this.t("orientation.skipped");
    return question.kind === "date"
      ? formatDate(answer, this.locale())
      : this.wording(`orientation.a.${question.id}.${answer}`);
  }

  protected render() {
    if (this.data === undefined) {
      return html`<section class="stack">
        <h1 tabindex="-1">${this.t("nav.learning")}</h1>
        ${this.errorMessage
          ? html`<p class="error" role="alert">${this.errorMessage}</p>
              <div class="actions">
                <ll-button @click=${() => void this.load()}>${this.t("state.retry")}</ll-button>
              </div>`
          : html`<p>${this.t("common.loading")}</p>`}
      </section>`;
    }
    return html`<section class="stack">
      ${this.mode === "ask"
        ? this.renderQuestion()
        : this.mode === "review"
          ? this.renderReview()
          : this.renderOverview(this.data)}
      ${this.errorMessage
        ? html`<p class="error" role="alert">${this.errorMessage}</p>`
        : nothing}
    </section>`;
  }

  private renderOverview(data: OrientationState) {
    const stored = data.stored;
    if (stored === null) {
      return html`
        <h1 tabindex="-1">${this.t("nav.learning")}</h1>
        <p>${this.wording("orientation.intro")}</p>
        ${this.canEdit()
          ? html`<p class="muted">${this.t("orientation.introDetail")}</p>
              <div class="actions">
                <ll-button variant="primary" @click=${() => this.ask(null)}>
                  ${this.t("orientation.start")}
                </ll-button>
              </div>`
          : html`<p class="muted">${this.t("orientation.readOnly")}</p>`}
      `;
    }
    return html`
      <h1 tabindex="-1">${this.t("nav.learning")}</h1>
      <p role="status">${this.notice}</p>
      ${stored.orientation === null
        ? nothing
        : html`<p>${this.wording(`orientation.name.${stored.orientation}`)}</p>`}
      ${stored.update_available && this.canEdit()
        ? html`<ll-card>
            <p>${this.t("orientation.updateAvailable")}</p>
            <div class="actions">
              <ll-button
                @click=${() => {
                  this.answers = { ...stored.answers };
                  void this.review();
                }}
              >
                ${this.t("orientation.seeUpdate")}
              </ll-button>
            </div>
          </ll-card>`
        : nothing}
      ${this.renderExam(data)}
      <ll-card>${visibleQuestions(data.questions, stored.answers).map((question) => {
        const title = this.wording(`orientation.q.${question.id}`);
        const settings = shownSettings(data.settings, question.id).filter(
          (setting) => setting.used_now,
        );
        const answered = question.id in stored.answers;
        return html`<div class="entry">
          <div class="row">
            <div>
              <h2>${title}</h2>
              <p class="answer">${this.answerText(question, stored.answers)}</p>
            </div>
            ${this.canEdit()
              ? html`<ll-button variant="quiet" @click=${() => this.ask(question.id)}>
                  ${this.t(answered ? "orientation.change" : "orientation.answer")}
                </ll-button>`
              : nothing}
          </div>
          ${settings.length === 0
            ? nothing
            : html`<ul>
                ${settings.map(
                  (setting) => html`<li>
                    ${this.describe(setting, setting.current)}
                    ${setting.status === "kept"
                      ? html`<ll-chip tone="active">${this.t("orientation.byHand")}</ll-chip>`
                      : nothing}
                  </li>`,
                )}
              </ul>`}
          ${question.id === "level" &&
          this.canEdit() &&
          ["basics", "comfortable"].includes(stored.answers.level ?? "")
            ? html`<p class="muted">${this.wording("orientation.levelTestHelp")}</p>
                <div class="actions">
                  <ll-button @click=${() => this.openLevelTest()}>
                    ${this.t("orientation.levelTest")}
                  </ll-button>
                </div>`
            : nothing}
          ${question.id === "reminder_time" && (stored.answers.reminder_time ?? "never") !== "never"
            ? html`<p class="muted">${this.t("orientation.reminderHelp")}</p>`
            : nothing}
        </div>`;
      })}</ll-card>
      ${this.renderSoon(
        this.settingsForLater(data.settings, data.questions, stored.answers),
        (setting) => html`<li>${this.describe(setting, setting.current)}</li>`,
      )}
      ${this.canEdit()
        ? html`<div class="actions">
              <ll-button @click=${() => this.ask(null)}>${this.t("orientation.again")}</ll-button>
            </div>
            <p class="muted">${this.t("orientation.progressSafe")}</p>`
        : html`<p class="muted">${this.t("orientation.readOnly")}</p>`}
    `;
  }

  private renderExam(data: OrientationState) {
    const exam = data.exam;
    if (exam === null) return nothing;
    return html`<ll-card>
      <h2>${this.t("orientation.exam")}</h2>
      <p>
        ${formatDate(exam.date, this.locale())} ·
        ${exam.days_remaining === 0
          ? this.t("orientation.examPast")
          : this.t(exam.days_remaining === 1 ? "orientation.examDay" : "orientation.examDays")
              .replace("{n}", String(exam.days_remaining))}
      </p>
      ${exam.tracks.length === 0
        ? nothing
        : html`<ul>
            ${exam.tracks.map(
              (track) => html`<li>
                <strong>${track.name}</strong> :
                ${track.remaining_cards === 0
                  ? this.t("orientation.examReady")
                  : this.t(track.feasible ? "orientation.examPace" : "orientation.examTooFast")
                      .replace("{needed}", String(track.required_new_per_day))
                      .replace("{allowed}", String(track.allowed_new_per_day))}
              </li>`,
            )}
          </ul>`}
    </ll-card>`;
  }

  private renderQuestion() {
    const asked = this.asked();
    const question = asked[this.step];
    if (question === undefined) return nothing;
    const answer = this.answers[question.id];
    const title = this.wording(`orientation.q.${question.id}`);
    return html`
      ${asked.length > 1
        ? html`<ll-progress
            .value=${this.step + 1}
            .max=${asked.length}
            .label=${this.t("orientation.progress")
              .replace("{step}", String(this.step + 1))
              .replace("{total}", String(asked.length))}
          ></ll-progress>`
        : nothing}
      <h1 id="question" tabindex="-1">${title}</h1>
      ${question.kind === "date"
        ? html`<input
            type="date"
            aria-labelledby="question"
            .value=${answer ?? ""}
            @input=${(event: Event) =>
              this.setAnswer(question.id, (event.target as HTMLInputElement).value)}
          />`
        : html`<fieldset aria-labelledby="question">
            ${question.options.map(
              (option) => html`<label class="choice">
                <input
                  type="radio"
                  name=${question.id}
                  value=${option}
                  .checked=${option === answer}
                  @change=${() => this.setAnswer(question.id, option)}
                />
                <span>${this.wording(`orientation.a.${question.id}.${option}`)}</span>
              </label>`,
            )}
          </fieldset>`}
      <div class="actions">
        <ll-button
          variant="primary"
          ?disabled=${answer === undefined || this.busy}
          @click=${() => void this.next()}
        >
          ${this.t("orientation.next")}
        </ll-button>
        <ll-button
          ?disabled=${this.busy}
          @click=${() => {
            this.setAnswer(question.id, undefined);
            void this.next();
          }}
        >
          ${this.t("orientation.skip")}
        </ll-button>
        <ll-button variant="quiet" ?disabled=${this.busy} @click=${() => this.back()}>
          ${this.t("orientation.back")}
        </ll-button>
      </div>
      <p class="muted">${this.wording("orientation.skipHelp")}</p>
    `;
  }

  private renderReview() {
    const preview = this.preview;
    if (preview === undefined) return nothing;
    const all = this.data?.questions ?? [];
    const usedNow = (question: OrientationQuestion) =>
      shownSettings(preview.settings, question.id).filter((setting) => setting.used_now);
    const questions = visibleQuestions(all, preview.answers).filter(
      (question) => usedNow(question).length > 0,
    );
    const later = this.settingsForLater(preview.settings, all, preview.answers);
    return html`
      <h1 tabindex="-1">${this.t("orientation.reviewTitle")}</h1>
      <p>${this.t("orientation.reviewBody")}</p>
      ${questions.length + later.length === 0 ? html`<p>${this.t("orientation.nothing")}</p>` : nothing}
      ${questions.map(
        (question) => html`<ll-card>
          <h2>${this.wording(`orientation.q.${question.id}`)}</h2>
          <p class="answer">${this.answerText(question, preview.answers)}</p>
          <ul>
            ${usedNow(question).map((setting) => this.renderPlanned(setting))}
          </ul>
        </ll-card>`,
      )}
      ${this.renderSoon(later, (setting) => this.renderPlanned(setting))}
      <div class="actions">
        <ll-button variant="primary" ?disabled=${this.busy} @click=${() => void this.apply()}>
          ${this.t("orientation.apply")}
        </ll-button>
        <ll-button ?disabled=${this.busy} @click=${() => this.showOverview()}>
          ${this.t("orientation.cancel")}
        </ll-button>
      </div>
      <p class="muted">${this.t("orientation.progressSafe")}</p>
    `;
  }

  private renderPlanned(setting: OrientationSetting) {
    const planned = this.describe(setting, setting.value);
    if (setting.status === "kept") {
      return html`<li>
        ${this.t("orientation.kept").replace(
          "{value}",
          this.describe(setting, setting.current),
        )}
        <label>
          <input
            type="checkbox"
            .checked=${this.replace.has(setting.key)}
            @change=${(event: Event) =>
              this.toggleReplace(setting.key, (event.target as HTMLInputElement).checked)}
          />
          <span>${this.t("orientation.replace").replace("{value}", planned)}</span>
        </label>
      </li>`;
    }
    return html`<li>
      ${planned}
      <span class="muted">
        ${setting.status === "unchanged"
          ? this.t("orientation.unchanged")
          : setting.current === null
            ? nothing
            : this.t("orientation.before").replace(
                "{value}",
                this.describe(setting, setting.current),
              )}
      </span>
    </li>`;
  }

  /** Choices kept for functions that do not exist yet, told once instead of on every line. */
  private settingsForLater(
    settings: readonly OrientationSetting[],
    questions: readonly OrientationQuestion[],
    answers: OrientationAnswers,
  ): OrientationSetting[] {
    return visibleQuestions(questions, answers)
      .flatMap((question) => shownSettings(settings, question.id))
      .filter((setting) => !setting.used_now);
  }

  private renderSoon(
    settings: readonly OrientationSetting[],
    line: (setting: OrientationSetting) => TemplateResult,
  ) {
    return settings.length === 0
      ? nothing
      : html`<ll-card>
          <h2>${this.t("orientation.soon")}</h2>
          <p class="muted">${this.t("orientation.soonBody")}</p>
          <ul>
            ${settings.map(line)}
          </ul>
        </ll-card>`;
  }

  private describe(setting: OrientationSetting, value: unknown): string {
    return describeSetting(setting.key, value, this.t, this.locale());
  }
}

if (
  globalThis.customElements !== undefined &&
  customElements.get("locklearn-orientation-view") === undefined
) {
  customElements.define("locklearn-orientation-view", LockLearnOrientationView);
}

declare global {
  interface HTMLElementTagNameMap {
    "locklearn-orientation-view": LockLearnOrientationView;
  }
}
