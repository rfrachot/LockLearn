import { css, html, LitElement, nothing } from "lit";
import { property, state } from "lit/decorators.js";

import { courseBlockStyles, renderBlocks, type BlockOptions } from "./course-blocks";
import {
  exerciseFieldStyles,
  renderAnswer,
  renderField,
  renderPlaced,
  renderUnread,
  withMarked,
  type FieldContext,
} from "./exercise-fields";
import {
  fieldTone,
  hasAnswer,
  type AnswerGroup,
  type ExerciseCorrection,
  type ExerciseQuestion,
  type FieldResult,
  type SolvedExercise,
} from "./exercise-model";
import type { ReferenceTable } from "./balance-model";
import { translate, type TranslationKey, type UiLanguage } from "./i18n";
import { ICONS } from "./icons";
import { readValidity, validityText } from "./lesson-model";
import "./lesson-section";
import {
  answerExercise,
  getExerciseReference,
  getSession,
  revealExerciseHint,
  type HomeAssistantLike,
  type SessionQuestion,
  type SessionState,
} from "./protocol";
import { fillText, labelled, renderSparks, sessionStyles, type Translate } from "./session-ui";

const SLOW_MS = 8000;

/** Who keeps and grades the answers when it is not a session: a case study. */
export interface ExerciseDesk {
  /** What was typed before, here or on another device. */
  draft: Record<string, unknown>;
  unread: string[];
  /** Whether the answer moves a card. */
  counts: boolean;
  /** Without it, answers are only kept: they are graded together later. */
  check: boolean;
  disabled: boolean;
  busy: boolean;
  changed: (answers: Record<string, unknown>) => void;
  submit: (answers: Record<string, unknown>) => void;
  hint: () => void;
  reference: (fieldId: string) => Promise<ReferenceTable>;
}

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
  /** Shown without a session: a worked example, or a question of a case with its desk. */
  @property({ attribute: false }) exercise?: ExerciseQuestion | SolvedExercise;
  @property({ attribute: false }) desk?: ExerciseDesk;
  @property() language: UiLanguage = "en";
  @property({ type: Boolean }) early = false;
  @property({ type: Number }) streak = 0;

  @state() private answers: Record<string, unknown> = {};
  @state() private marked: Record<string, AnswerGroup> = {};
  @state() private unread: string[] = [];
  @state() private references: Record<string, ReferenceTable> = {};
  @state() private correction?: ExerciseCorrection;
  @state() private next?: SessionState;
  @state() private loading = false;
  @state() private slow = false;
  @state() private errorMessage = "";

  private startedAt = performance.now();
  private shownDraw = "";
  private shownKind = "";
  private shownUnread: string[] = [];
  private focusOn?: string;

  static styles = [
    sessionStyles,
    courseBlockStyles,
    exerciseFieldStyles,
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

      .result.good > svg {
        color: var(--ll-ok);
      }

      .result.bad > svg {
        color: var(--ll-ko);
      }

      .given {
        display: inline;
        font-weight: 700;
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
    const kind = this.shown()?.kind ?? "";
    if (draw === this.shownDraw) {
      if (this.desk === undefined) return;
      // The same question comes back corrected, or with fields that could not be read.
      if (kind === "correction" && this.shownKind !== kind) {
        this.focusOn = ".verdict h3";
        // An exam without the names gives them with its correction.
        void this.loadReferences();
      }
      this.shownKind = kind;
      this.takeUnread(this.desk.unread);
      return;
    }
    this.shownDraw = draw;
    this.shownKind = kind;
    this.shownUnread = [];
    this.answers = { ...this.desk?.draft };
    this.marked = {};
    this.unread = [];
    this.correction = undefined;
    this.next = undefined;
    this.errorMessage = "";
    this.slow = false;
    this.startedAt = performance.now();
    if (this.desk !== undefined) this.takeUnread(this.desk.unread);
    void this.loadReferences();
  }

  private takeUnread(unread: string[]): void {
    if (unread.join() === this.shownUnread.join()) return;
    this.shownUnread = unread;
    this.unread = unread;
    if (unread.length > 0) this.focusOn = `#field-${unread[0]}`;
  }

  /** Labels help to fill the table. Without them it can still be filled. */
  private async loadReferences(): Promise<void> {
    const exercise = this.shown();
    if (this.hass === undefined || exercise === undefined) return;
    for (const field of exercise.fields) {
      const id = field.reference;
      if (id === undefined || this.references[id] !== undefined) continue;
      try {
        const table = await (this.desk === undefined
          ? getExerciseReference(this.hass, exercise.draw_id, field.id)
          : this.desk.reference(field.id));
        this.references = { ...this.references, [id]: table };
      } catch {
        // Not allowed, or no connection.
      }
    }
  }

  protected updated(): void {
    // A field cannot take the focus before it is open again.
    if (this.focusOn === undefined || this.loading || this.desk?.busy === true) return;
    const target = this.renderRoot.querySelector<HTMLElement>(this.focusOn);
    this.focusOn = undefined;
    target?.focus();
  }

  private blocks(): BlockOptions {
    return { locale: this.language };
  }

  private fields(): FieldContext {
    return {
      locale: this.language,
      t: this.t,
      answers: this.answers,
      marked: this.marked,
      unread: this.unread,
      references: this.references,
      disabled: this.locked(),
      setAnswer: (id, value) => this.setAnswer(id, value),
      setMarked: (id, value) => {
        this.marked = { ...this.marked, [id]: value };
        this.desk?.changed(this.allAnswers());
      },
      focus: (selector) => {
        this.focusOn = selector;
      },
    };
  }

  /** Fields inside the statement: a control, then what was answered there. */
  private statementBlocks(exercise: ExerciseQuestion): BlockOptions {
    const ctx = this.fields();
    const answers = (exercise as Partial<SolvedExercise>).answers;
    const results = (exercise as Partial<ExerciseCorrection>).grading?.fields;
    return {
      locale: this.language,
      field: (id) => {
        const field = exercise.fields.find((item) => item.id === id);
        if (field === undefined) return nothing;
        if (answers === undefined) return renderPlaced(field, ctx);
        const result = results?.find((item) => item.id === id);
        if (result === undefined) {
          return html`<strong class="given">${renderAnswer(field, answers[id], ctx)}</strong>`;
        }
        const tone = fieldTone(result.status);
        return html`<span class="given ${tone === "good" ? "ok" : tone === "bad" ? "ko" : ""}"
          >${result.given === null ? "…" : renderAnswer(field, result.given, ctx)}<span class="sign"
            >${tone === "good" ? ICONS.check : ICONS.close}</span
          ></span
        >`;
      },
    };
  }

  private locked(): boolean {
    return this.loading || this.desk?.busy === true || this.desk?.disabled === true;
  }

  private allAnswers(): Record<string, unknown> {
    return withMarked(this.answers, this.marked);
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
    if (this.desk !== undefined) {
      // The same unreadable answer sent again has to be pointed at again.
      this.shownUnread = [];
      if (this.desk.check && !this.locked()) this.desk.submit(answers);
      return;
    }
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
    if (this.desk !== undefined) {
      this.desk.hint();
      return;
    }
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
    this.desk?.changed(this.allAnswers());
  }

  protected render() {
    const exercise = this.correction ?? this.shown();
    if (exercise === undefined) return nothing;
    return html`<article class="question" lang=${exercise.language}>
      <h2>${exercise.title}</h2>
      ${this.renderValidity()}
      <div class="course statement">${renderBlocks(exercise.statement, this.statementBlocks(exercise))}</div>
      ${this.renderHints(exercise)}
      ${exercise.kind === "correction"
        ? this.renderCorrection(exercise as ExerciseCorrection)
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

  private renderValidity() {
    const period = validityText(
      readValidity(this.question?.payload.validity),
      this.language,
      this.t,
    );
    return period === "" ? nothing : html`<p class="muted" lang=${this.language}>${period}</p>`;
  }

  /** After a mistake: the part of the lesson that explains it. */
  private renderLessons(correction: ExerciseCorrection) {
    if (correction.grading.result === "correct" || this.session === undefined) return nothing;
    return html`<locklearn-lesson-links
      lang=${this.language}
      .hass=${this.hass}
      .profileId=${this.session.profile_id}
      .trackId=${this.session.track_id ?? ""}
      .itemId=${this.question?.learning_item_id ?? ""}
      .language=${this.language}
    ></locklearn-lesson-links>`;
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
    const ctx = this.fields();
    const blank = !hasAnswer(this.allAnswers());
    return html`<form
      id="exercise-form"
      class="setup"
      novalidate
      @submit=${(event: SubmitEvent) => {
        event.preventDefault();
        if (!blank) void this.submit(this.allAnswers());
      }}
    >
      <fieldset class="fields" ?disabled=${this.locked()}>
        ${exercise.fields.map((field) =>
          field.placed === true ? renderUnread(field, ctx) : renderField(field, ctx),
        )}
      </fieldset>
      ${this.slow
        ? html`<div class="notice" role="status" lang=${this.language}>
            ${this.t("exercise.slow")}
          </div>`
        : nothing}
      <!-- With several fields, Enter needs a native button to send the form. -->
      <button type="submit" hidden></button>
      ${this.desk?.check === true && !this.desk.disabled
        ? html`<p class="muted" lang=${this.language}>
            ${this.t(this.desk.counts ? "case.counts" : "case.practice")}
          </p>`
        : nothing}
      <div class="actions" lang=${this.language}>
        ${this.desk?.check === false
          ? nothing
          : html`<ll-button
                variant="primary"
                @click=${() => void this.submit(this.allAnswers())}
                ?disabled=${this.locked() || blank}
                >${this.t("exercise.check")}</ll-button
              >
              <ll-button @click=${() => void this.submit({})} ?disabled=${this.locked()}
                >${this.t("quiz.idk")}</ll-button
              >`}
        ${left > 0 && this.desk?.disabled !== true
          ? html`<ll-button variant="quiet" @click=${() => void this.hint()} ?disabled=${this.locked()}
              >${this.t(left === 1 ? "exercise.lastHint" : "exercise.hint", { n: left })}</ll-button
            >`
          : nothing}
      </div>
    </form>`;
  }

  private renderExample(exercise: SolvedExercise) {
    const ctx = this.fields();
    return html`<ul class="results">
        ${exercise.fields.filter((field) => field.placed !== true).map(
          (field) => html`<li class="result">
            <div>
              <span class="muted">${field.label}</span>
              <div class="given">${renderAnswer(field, exercise.answers[field.id], ctx)}</div>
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
    // In a case, most questions are practice: no level to talk about.
    const effect: TranslationKey | undefined =
      this.desk?.counts === false
        ? undefined
        : verdict === "hold"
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
          </div>`}
      ${this.renderLessons(correction)}`;
  }

  private renderResult(correction: ExerciseCorrection, result: FieldResult) {
    const field = correction.fields.find((item) => item.id === result.id);
    const right = result.status === "correct";
    // The statement already shows it, right in its place.
    if (field === undefined || (right && field.placed === true)) return nothing;
    const tone = fieldTone(result.status);
    const ctx = this.fields();
    const expected = correction.answers[result.id];
    return html`<li class="result ${tone}">
      ${tone === "good" ? ICONS.check : ICONS.close}
      <div>
        <span class="muted">${field.label}</span>
        <strong lang=${this.language}>${this.t(`exercise.status.${result.status}`)}</strong>
        ${result.given === null
          ? nothing
          : html`<div>
              <span lang=${this.language}
                >${labelled(this.t("quiz.yourAnswer"), this.language)}</span
              >
              ${renderAnswer(field, result.given, ctx, right ? undefined : expected, result.details)}
            </div>`}
        ${right
          ? nothing
          : html`<div>
              <span lang=${this.language}
                >${labelled(this.t("exercise.expected"), this.language)}</span
              >
              <div class="given">${renderAnswer(field, expected, ctx, undefined, result.details)}</div>
            </div>`}
        ${result.details?.turned === true
          ? html`<p lang=${this.language}>
              ${this.t("balance.turned", {
                left: field.left_label ?? "",
                right: field.right_label ?? "",
              })}
            </p>`
          : nothing}
        ${result.details?.balanced === false
          ? html`<p lang=${this.language}>${this.t("balance.uneven")}</p>`
          : nothing}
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
