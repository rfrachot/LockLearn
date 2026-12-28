import { css, html, LitElement, nothing } from "lit";
import { property, state } from "lit/decorators.js";

import type { DraftKeeper, SaveStatus } from "./case-drafts";
import {
  draftOf,
  formatPoints,
  pointsSoFar,
  type CaseQuestion,
  type CaseState,
} from "./case-model";
import { courseBlockStyles, renderBlocks } from "./course-blocks";
import type { ReferenceTable } from "./balance-model";
import type { ExerciseDesk } from "./exercise-view";
import "./exercise-view";
import { translate, type UiLanguage } from "./i18n";
import { ICONS } from "./icons";
import "./lesson-section";
import type { HomeAssistantLike } from "./protocol";
import { scrollToTop } from "./scroll";
import { fillText, sessionStyles, type Translate } from "./session-ui";

/** What the desk asks of the screen around it: a case, or a part of an exam. */
export interface CaseDeskActions {
  go: (key: string) => void;
  /** Only when each question is corrected at once. */
  answer?: (key: string, answers: Record<string, unknown>) => void;
  hint?: (key: string) => void;
  reference: (fieldId: string) => Promise<ReferenceTable>;
}

/**
 * The papers of a case beside one of its questions.
 *
 * Slots: `head` (ways out, above), `total` (once finished), `notice` and `end` (under the
 * question).
 */
export class LockLearnCaseDesk extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistantLike;
  @property({ attribute: false }) case?: CaseState;
  /** Key of the question on screen. */
  @property() question = "";
  @property({ attribute: false }) drafts?: DraftKeeper;
  @property({ attribute: false }) actions?: CaseDeskActions;
  @property({ attribute: false }) unread: Record<string, string[]> = {};
  @property() saving: SaveStatus = "";
  @property({ type: Boolean }) busy = false;
  @property({ type: Boolean }) mayAnswer = false;
  /** During an exam: no word about the cards, nor about the order. */
  @property({ type: Boolean }) exam = false;
  @property() language: UiLanguage = "en";

  @state() private papers = false;

  static styles = [
    sessionStyles,
    courseBlockStyles,
    css`
      :host {
        max-width: none;
        margin-inline: 0;
      }

      .screen {
        container-type: inline-size;
      }

      .desk {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        align-items: start;
        gap: var(--ll-space-5);
      }

      .papers {
        display: grid;
        gap: var(--ll-space-4);
      }

      .desk .papers:not(.first) {
        display: none;
      }

      .papers details {
        padding: 0;
        border: 0;
      }

      ll-sheet .papers {
        padding-block-start: var(--ll-space-4);
      }

      /* On a phone, the papers stay one touch away while typing. */
      .head {
        position: sticky;
        top: 56px;
        z-index: 2;
        padding-block: var(--ll-space-2);
        background: var(--ll-ground, var(--ll-surface));
      }

      @container (min-width: 860px) {
        .desk {
          grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
        }

        .desk .papers,
        .desk .papers:not(.first) {
          display: grid;
          position: sticky;
          top: 80px;
          max-height: calc(100vh - 110px);
          overflow: auto;
        }

        .open-papers {
          display: none;
        }

        .head {
          position: static;
        }
      }

      /* Clear of the bars that stay on top of the page. */
      .question {
        scroll-margin-top: 130px;
      }

      .steps {
        display: flex;
        flex-wrap: wrap;
        gap: var(--ll-space-2);
        margin: 0;
        padding: 0;
        list-style: none;
      }

      .step {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 4px;
        min-width: 44px;
        min-height: 44px;
        padding: 0 var(--ll-space-3);
        border: 1px solid var(--ll-edge);
        border-radius: var(--ll-radius-pill);
        color: var(--ll-text);
        background: transparent;
        font: inherit;
        cursor: pointer;
      }

      .step[aria-current] {
        border-color: var(--ll-lamp);
        background: var(--ll-raised);
        font-weight: 700;
      }

      .step svg {
        width: 16px;
        height: 16px;
      }

      .step .ok {
        color: var(--ll-ok);
      }

      .step .ko {
        color: var(--ll-ko);
      }

      .head,
      .marks {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: var(--ll-space-2) var(--ll-space-4);
      }

    `,
  ];

  private readonly t: Translate = (key, values) =>
    fillText(translate(this.language, key), values);

  private locale(): UiLanguage {
    return this.language;
  }

  private go(key: string): void {
    this.actions?.go(key);
  }

  /** Shows the question from its start: under the result, once there is one. */
  async reveal(): Promise<void> {
    await this.updateComplete;
    if (this.case?.status === "open") scrollToTop(this);
    else this.renderRoot.querySelector(".question")?.scrollIntoView({ block: "start" });
  }

  private exerciseDesk(open: CaseState, question: CaseQuestion): ExerciseDesk {
    const { actions } = this;
    return {
      draft: draftOf(question, this.drafts?.typed ?? {}),
      unread: this.unread[question.key] ?? [],
      counts: question.counts,
      check: open.correction === "each" && open.current === question.key,
      disabled: open.status !== "open" || !this.mayAnswer,
      busy: this.busy,
      changed: (answers) => this.drafts?.type(question.key, answers),
      submit: (answers) => actions?.answer?.(question.key, answers),
      hint: () => actions?.hint?.(question.key),
      reference: (fieldId) =>
        actions === undefined ? Promise.reject(new Error("closed")) : actions.reference(fieldId),
    };
  }

  protected render() {
    const open = this.case;
    if (open === undefined) return nothing;
    const question = open.questions.find((item) => item.key === this.question) ?? open.questions[0];
    const index = open.questions.indexOf(question);
    const untouched = index === 0 && open.current === question.key;
    return html`<div class="screen">
      <section class="stack">
        <div class="head">
          <slot name="head"></slot>
          <ll-button
            class="open-papers"
            aria-haspopup="dialog"
            @click=${() => (this.papers = true)}
            >${this.t("case.openPapers")}</ll-button
          >
        </div>
        <slot name="total"></slot>
        <h2 lang=${open.language}>${open.title}</h2>
        ${this.renderSteps(open, question)}
        <div class="desk">
          <section class="papers ${untouched ? "first" : ""}" aria-label=${this.t("case.papers")}>
            ${this.renderPapers(open)}
          </section>
          <div class="stack question">${this.renderQuestion(open, question, index)}</div>
        </div>
      </section>
      <ll-sheet
        .heading=${this.t("case.papers")}
        .closeLabel=${this.t("common.close")}
        ?open=${this.papers}
        @ll-close=${() => (this.papers = false)}
      >
        ${this.papers ? html`<div class="papers">${this.renderPapers(open)}</div>` : nothing}
      </ll-sheet>
    </div>`;
  }

  private points(points: number | null, most: number): string {
    return this.t("case.pointsOf", {
      n: formatPoints(points ?? 0, this.locale()),
      max: formatPoints(most, this.locale()),
    });
  }

  private renderSteps(open: CaseState, shown: CaseQuestion) {
    return html`<nav aria-label=${this.t("case.questions")}>
      <ol class="steps">
        ${open.questions.map((question, index) => {
          const share = question.points === null ? null : question.points / question.max_points;
          return html`<li>
            <button
              class="step"
              aria-current=${question === shown ? "step" : nothing}
              aria-label=${this.t(
                question.points === null ? "case.step" : "case.stepDone",
                {
                  n: index + 1,
                  points: this.points(question.points, question.max_points),
                },
              )}
              @click=${() => this.go(question.key)}
            >
              ${index + 1}
              ${share === null
                ? nothing
                : html`<span class=${share === 1 ? "ok" : share === 0 ? "ko" : ""}
                    >${share === 1 ? ICONS.check : share === 0 ? ICONS.close : "~"}</span
                  >`}
            </button>
          </li>`;
        })}
      </ol>
    </nav>`;
  }

  private renderPapers(open: CaseState) {
    // Numbers and dates of a case are written the way the learner reads them.
    const options = { locale: this.locale() };
    return html`<ll-card>
        <div class="course" lang=${open.language}>${renderBlocks(open.statement, options)}</div>
      </ll-card>
      ${open.documents.map(
        (item) => html`<ll-card>
          <details ?open=${!item.annex}>
            <summary>
              <span lang=${open.language}>${item.title}</span>
              ${item.annex ? html`<span class="muted">· ${this.t("case.annex")}</span>` : nothing}
            </summary>
            <div class="details-body course" lang=${open.language}>
              ${renderBlocks(item.blocks, options)}
            </div>
          </details>
        </ll-card>`,
      )}`;
  }

  private renderQuestion(open: CaseState, question: CaseQuestion, index: number) {
    const next = open.questions[index + 1];
    const waits = open.correction === "each" && question.status === "open";
    const last = next === undefined;
    return html`<ll-card>
        <div class="setup">
          <div class="marks muted">
            <span
              >${this.t("case.position", { n: index + 1, total: open.questions.length })} ·
              ${question.points === null
                ? this.t("case.points", { n: formatPoints(question.max_points, this.locale()) })
                : this.points(question.points, question.max_points)}</span
            >
            ${open.status !== "open" || question.status !== "open" || this.saving === "" || !this.mayAnswer
              ? nothing
              : html`<span role="status">${this.t(`case.save.${this.saving}`)}</span>`}
          </div>
          <locklearn-exercise
            .hass=${this.hass}
            .exercise=${question.exercise}
            .desk=${this.exerciseDesk(open, question)}
            .language=${this.locale()}
          ></locklearn-exercise>
          ${question.sections.length === 0 || question.points === question.max_points
            ? nothing
            : html`<locklearn-lesson-links
                .hass=${this.hass}
                .profileId=${open.profile_id}
                .trackId=${open.track_id}
                .given=${question.sections}
                .language=${this.locale()}
              ></locklearn-lesson-links>`}
          ${waits && !this.exam && open.status === "open" && open.current !== question.key
            ? html`<p class="notice">${this.t("case.inOrder")}</p>`
            : nothing}
        </div>
      </ll-card>
      <slot name="notice"></slot>
      <nav class="actions" aria-label=${this.t("case.turn")}>
        ${index === 0
          ? nothing
          : html`<ll-button
              variant="quiet"
              @click=${() => this.go(open.questions[index - 1].key)}
              >${this.t("case.previous")}</ll-button
            >`}
        ${last
          ? nothing
          : html`<ll-button
              variant=${waits ? "quiet" : "primary"}
              @click=${() => this.go(next.key)}
              >${this.t("case.next")}</ll-button
            >`}
        <slot name="end"></slot>
      </nav>
      ${open.status === "open" && open.correction === "each" && pointsSoFar(open) > 0
        ? html`<p class="muted">
            ${this.t("case.soFar", { points: this.points(pointsSoFar(open), open.max_points) })}
          </p>`
        : nothing}`;
  }
}

if (
  globalThis.customElements !== undefined &&
  customElements.get("locklearn-case-desk") === undefined
) {
  customElements.define("locklearn-case-desk", LockLearnCaseDesk);
}

declare global {
  interface HTMLElementTagNameMap {
    "locklearn-case-desk": LockLearnCaseDesk;
  }
}
