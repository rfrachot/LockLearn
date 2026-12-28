import { css, html, LitElement, nothing, type TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";

import { courseBlockStyles, renderBlocks, type BlockOptions } from "./course-blocks";
import {
  fieldTone,
  formatDecimal,
  hasAnswer,
  isNumberValue,
  type ExerciseCorrection,
  type ExerciseField,
  type ExerciseQuestion,
  type FieldResult,
  type SolvedExercise,
} from "./exercise-model";
import { translate, type TranslationKey, type UiLanguage } from "./i18n";
import { ICONS } from "./icons";
import {
  answerExercise,
  getSession,
  revealExerciseHint,
  type HomeAssistantLike,
  type SessionQuestion,
  type SessionState,
} from "./protocol";
import { fillText, labelled, renderSparks, sessionStyles, type Translate } from "./session-ui";

const SLOW_MS = 8000;

/**
 * One exercise: its values, its answers, its correction. Learn and Quiz both show it.
 *
 * It sends `ll-exercise-session` when the session changed without leaving the question,
 * `ll-exercise-graded` once the answer is recorded, and `ll-exercise-done` when the
 * learner goes on. The two last ones carry the new session.
 */
export class LockLearnExercise extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistantLike;
  @property({ attribute: false }) session?: SessionState;
  @property({ attribute: false }) question?: SessionQuestion;
  /** Shown alone, without a session: a worked example. */
  @property({ attribute: false }) exercise?: ExerciseQuestion | SolvedExercise;
  @property() language: UiLanguage = "en";
  @property({ type: Boolean }) early = false;
  @property({ type: Number }) streak = 0;

  @state() private answers: Record<string, unknown> = {};
  @state() private unread: string[] = [];
  @state() private correction?: ExerciseCorrection;
  @state() private next?: SessionState;
  @state() private loading = false;
  @state() private slow = false;
  @state() private errorMessage = "";

  private startedAt = performance.now();
  private shownDraw = "";
  private focusOn?: string;

  static styles = [
    sessionStyles,
    courseBlockStyles,
    css`
      :host {
        max-width: none;
        margin-inline: 0;
      }

      .fields {
        display: grid;
        gap: var(--ll-space-4);
        margin: 0;
        padding: 0;
        border: 0;
      }

      .entry {
        display: grid;
        gap: 6px;
        min-width: 0;
      }

      .entry label {
        color: var(--ll-muted);
        font-size: var(--ll-text-small);
      }

      .with-unit {
        display: flex;
        align-items: center;
        gap: var(--ll-space-2);
        max-width: 22rem;
      }

      .with-unit input {
        font-variant-numeric: tabular-nums;
      }

      .with-unit input[aria-invalid="true"] {
        border-color: var(--ll-ko);
      }

      .unread {
        color: var(--ll-ko);
        font-size: var(--ll-text-small);
      }

      .results {
        display: grid;
        gap: var(--ll-space-2);
        margin: 0;
        padding: 0;
        list-style: none;
      }

      .result {
        display: grid;
        grid-template-columns: auto minmax(0, 1fr);
        gap: 4px var(--ll-space-3);
        padding: var(--ll-space-3);
        border: 1px solid var(--ll-line);
        border-radius: var(--ll-radius-control);
        background: var(--ll-raised);
      }

      .result > svg {
        width: 20px;
        height: 20px;
        margin-block-start: 2px;
      }

      .result.good > svg,
      .ok {
        color: var(--ll-ok);
      }

      .result.bad > svg,
      .ko {
        color: var(--ll-ko);
      }

      .result > div {
        display: grid;
        gap: 4px;
        grid-column: 2;
      }

      .verdict {
        display: grid;
        gap: var(--ll-space-2);
      }

      /* Focused by the screen itself, to be read first: there is nothing to press. */
      .verdict h3:focus {
        outline: none;
      }

      .verdict h3 {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--ll-space-3);
        font: 700 var(--ll-text-title) / 1.25 var(--ll-font-display);
      }
    `,
  ];

  private readonly t: Translate = (key, values) =>
    fillText(translate(this.language, key), values);

  private shown(): ExerciseQuestion | undefined {
    return this.exercise ?? (this.question?.payload.exercise as ExerciseQuestion | undefined);
  }

  protected willUpdate(): void {
    const draw = this.shown()?.draw_id ?? "";
    if (draw === this.shownDraw) return;
    this.shownDraw = draw;
    this.answers = {};
    this.unread = [];
    this.correction = undefined;
    this.next = undefined;
    this.errorMessage = "";
    this.slow = false;
    this.startedAt = performance.now();
  }

  protected updated(): void {
    if (this.focusOn === undefined) return;
    const target = this.renderRoot.querySelector<HTMLElement>(this.focusOn);
    this.focusOn = undefined;
    target?.focus();
  }

  private blocks(): BlockOptions {
    return { locale: this.language };
  }

  private tell(name: string, session: SessionState): void {
    this.dispatchEvent(
      new CustomEvent(name, {
        detail: { session, correction: this.correction },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private async submit(answers: Record<string, unknown>): Promise<void> {
    const { hass, session, question } = this;
    if (this.loading || hass === undefined || session === undefined || question === undefined) return;
    this.loading = true;
    this.slow = false;
    this.errorMessage = "";
    const watch = globalThis.setTimeout(() => {
      // The same answer sent twice is recorded once: trying again is safe.
      this.slow = true;
      this.loading = false;
    }, SLOW_MS);
    try {
      const reply = await answerExercise(hass, session, question.question_id, {
        answers,
        language: this.language,
        early: this.early,
        elapsedMs: Math.max(0, Math.round(performance.now() - this.startedAt)),
      });
      if (this.correction !== undefined || question !== this.question) return;
      if (!reply.recorded) {
        this.unread = reply.unrecognized_fields;
        this.focusOn = `#field-${this.unread[0]}`;
        return;
      }
      this.unread = [];
      this.correction = reply.correction;
      this.next = reply.session;
      this.focusOn = ".verdict h3";
      this.tell("ll-exercise-graded", reply.session);
    } catch (error) {
      this.errorMessage = error instanceof Error ? error.message : String((error as { message?: unknown })?.message ?? error);
      await this.reload();
    } finally {
      globalThis.clearTimeout(watch);
      this.loading = false;
      this.slow = false;
    }
  }

  /** Another device may have answered: show where the session really is. */
  private async reload(): Promise<void> {
    if (this.hass === undefined || this.session === undefined) return;
    try {
      this.tell("ll-exercise-session", await getSession(this.hass, this.session.id));
    } catch {
      // The first error is the one to read.
    }
  }

  private async hint(): Promise<void> {
    const { hass, session, question } = this;
    if (this.loading || hass === undefined || session === undefined || question === undefined) return;
    this.loading = true;
    this.errorMessage = "";
    try {
      this.tell(
        "ll-exercise-session",
        await revealExerciseHint(hass, session.id, question.question_id),
      );
    } catch (error) {
      this.errorMessage = error instanceof Error ? error.message : String((error as { message?: unknown })?.message ?? error);
    } finally {
      this.loading = false;
    }
  }

  private setAnswer(id: string, value: unknown): void {
    this.answers = { ...this.answers, [id]: value };
    this.unread = this.unread.filter((item) => item !== id);
  }

  protected render() {
    const exercise = this.correction ?? this.shown();
    if (exercise === undefined) return nothing;
    return html`<article class="question" lang=${exercise.language}>
      <h2>${exercise.title}</h2>
      <div class="course statement">${renderBlocks(exercise.statement, this.blocks())}</div>
      ${this.renderHints(exercise)}
      ${this.correction !== undefined
        ? this.renderCorrection(this.correction)
        : exercise.kind === "example"
          ? this.renderExample(exercise as SolvedExercise)
          : this.renderForm(exercise)}
      ${this.errorMessage === ""
        ? nothing
        : html`<div class="error" role="alert" lang=${this.language}>
            <strong>${this.t("exercise.error")}</strong>
            <div>${this.errorMessage}</div>
          </div>`}
      <slot></slot>
    </article>`;
  }

  private renderHints(exercise: ExerciseQuestion) {
    if (exercise.kind === "example" || exercise.hints.length === 0) return nothing;
    return html`<div class="notice" role="status">
      <strong lang=${this.language}>${this.t("exercise.hints")}</strong>
      <div class="course">${renderBlocks(exercise.hints, this.blocks())}</div>
    </div>`;
  }

  private renderForm(exercise: ExerciseQuestion) {
    const left = exercise.hint_count - exercise.hints.length;
    return html`<form
      class="setup"
      novalidate
      @submit=${(event: SubmitEvent) => {
        event.preventDefault();
        if (hasAnswer(this.answers)) void this.submit(this.answers);
      }}
    >
      <fieldset class="fields" ?disabled=${this.loading}>
        ${exercise.fields.map((field) => this.renderField(field))}
      </fieldset>
      ${this.slow
        ? html`<div class="notice" role="status" lang=${this.language}>
            ${this.t("exercise.slow")}
          </div>`
        : nothing}
      <!-- With several fields, Enter needs a native button to send the form. -->
      <button type="submit" hidden></button>
      <div class="actions" lang=${this.language}>
        <ll-button
          variant="primary"
          @click=${() => void this.submit(this.answers)}
          ?disabled=${this.loading || !hasAnswer(this.answers)}
          >${this.t("exercise.check")}</ll-button
        >
        <ll-button @click=${() => void this.submit({})} ?disabled=${this.loading}
          >${this.t("quiz.idk")}</ll-button
        >
        ${left > 0
          ? html`<ll-button variant="quiet" @click=${() => void this.hint()} ?disabled=${this.loading}
              >${this.t(left === 1 ? "exercise.lastHint" : "exercise.hint", { n: left })}</ll-button
            >`
          : nothing}
      </div>
    </form>`;
  }

  private renderField(field: ExerciseField) {
    if (field.type !== "number") return nothing;
    const unread = this.unread.includes(field.id);
    const help = `help-${field.id}`;
    return html`<div class="entry">
      <label for=${`field-${field.id}`}>${field.label}</label>
      <div class="with-unit">
        <input
          id=${`field-${field.id}`}
          type="text"
          inputmode="decimal"
          autocomplete="off"
          .value=${typeof this.answers[field.id] === "string" ? (this.answers[field.id] as string) : ""}
          aria-invalid=${unread ? "true" : "false"}
          aria-describedby=${unread ? help : nothing}
          @input=${(event: Event) =>
            this.setAnswer(field.id, (event.currentTarget as HTMLInputElement).value)}
        />
        ${field.unit ? html`<span>${field.unit}</span>` : nothing}
      </div>
      ${unread
        ? html`<p class="unread" id=${help} role="alert" lang=${this.language}>
            ${this.t("exercise.unreadNumber")}
          </p>`
        : nothing}
    </div>`;
  }

  /** What was answered or expected, in words. */
  private renderAnswer(value: unknown): TemplateResult | typeof nothing {
    return isNumberValue(value)
      ? html`<span class="value"
          >${formatDecimal(value.value, value.places, this.language, value.unit)}</span
        >`
      : nothing;
  }

  private renderExample(exercise: SolvedExercise) {
    return html`<ul class="results">
        ${exercise.fields.map(
          (field) => html`<li class="result">
            <div>
              <span class="muted">${field.label}</span>
              <strong>${this.renderAnswer(exercise.answers[field.id])}</strong>
            </div>
          </li>`,
        )}
      </ul>
      ${this.renderSolution(exercise)}`;
  }

  private renderSolution(exercise: SolvedExercise) {
    if (exercise.solution.length === 0) return nothing;
    return html`<section class="setup">
      <h3 lang=${this.language}>${this.t("exercise.solution")}</h3>
      <div class="course">${renderBlocks(exercise.solution, this.blocks())}</div>
    </section>`;
  }

  private renderCorrection(correction: ExerciseCorrection) {
    const { verdict, result, score } = correction.grading;
    const effect: TranslationKey | undefined =
      verdict === "hold"
        ? "exercise.effectHold"
        : verdict === "relearn"
          ? "exercise.effectRelearn"
          : undefined;
    return html`<section class="verdict" lang=${this.language}>
        <h3 tabindex="-1" class=${result === "correct" ? "ok" : result === "wrong" ? "ko" : ""}>
          ${result === "correct"
            ? html`<span class="success" aria-hidden="true">${ICONS.check}${renderSparks()}</span>`
            : nothing}
          ${result === "correct"
            ? this.t("quiz.correct")
            : result === "idk"
              ? this.t("quiz.idkFeedback")
              : this.t(result === "partial" ? "exercise.partial" : "exercise.wrong", {
                  n: Math.floor(score * 100 + 1e-9),
                })}
          ${this.streak >= 3 && result === "correct"
            ? html`<span class="streak">${this.t("play.streak", { n: this.streak })}</span>`
            : nothing}
        </h3>
        ${effect === undefined ? nothing : html`<p class="muted">${this.t(effect)}</p>`}
      </section>
      <ul class="results">
        ${correction.grading.fields.map((item) => this.renderResult(correction, item))}
      </ul>
      ${this.renderSolution(correction)}
      ${this.next === undefined
        ? nothing
        : html`<div class="actions" lang=${this.language}>
            <ll-button
              variant="primary"
              @click=${() => this.next !== undefined && this.tell("ll-exercise-done", this.next)}
              >${this.t("quiz.continue")}</ll-button
            >
          </div>`}`;
  }

  private renderResult(correction: ExerciseCorrection, result: FieldResult) {
    const field = correction.fields.find((item) => item.id === result.id);
    const tone = fieldTone(result.status);
    const right = result.status === "correct";
    return html`<li class="result ${tone}">
      ${tone === "good" ? ICONS.check : ICONS.close}
      <div>
        <span class="muted">${field?.label ?? ""}</span>
        <strong lang=${this.language}>${this.t(`exercise.status.${result.status}`)}</strong>
        ${result.given === null
          ? nothing
          : html`<span>
              <span lang=${this.language}
                >${labelled(this.t("quiz.yourAnswer"), this.language)}</span
              >
              ${this.renderAnswer(result.given)}
            </span>`}
        ${right
          ? nothing
          : html`<span>
              <span lang=${this.language}
                >${labelled(this.t("exercise.expected"), this.language)}</span
              >
              <strong>${this.renderAnswer(correction.answers[result.id])}</strong>
            </span>`}
        ${result.message === null ? nothing : html`<p>${result.message}</p>`}
      </div>
    </li>`;
  }
}

if (
  globalThis.customElements !== undefined &&
  customElements.get("locklearn-exercise") === undefined
) {
  customElements.define("locklearn-exercise", LockLearnExercise);
}

declare global {
  interface HTMLElementTagNameMap {
    "locklearn-exercise": LockLearnExercise;
  }
}
