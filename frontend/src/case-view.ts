import { css, html, LitElement, nothing } from "lit";
import { property, state } from "lit/decorators.js";

import {
  draftOf,
  emptyQuestions,
  firstQuestion,
  formatPoints,
  pointsSoFar,
  type CaseCorrectionMode,
  type CaseList,
  type CaseQuestion,
  type CaseReply,
  type CaseState,
  type CaseSummary,
} from "./case-model";
import { courseBlockStyles, renderBlocks } from "./course-blocks";
import type { ExerciseDesk } from "./exercise-view";
import "./exercise-view";
import { languageFallback, translate, type UiLanguage } from "./i18n";
import { ICONS } from "./icons";
import { canAnswerProfile } from "./learn-model";
import { validityText } from "./lesson-model";
import "./lesson-section";
import {
  answerCase,
  finishCase,
  getCase,
  getCaseReference,
  getCases,
  revealCaseHint,
  saveCaseDraft,
  startCase,
  type DashboardResponse,
  type DashboardTrack,
  type HomeAssistantLike,
  type VisibleProfile,
} from "./protocol";
import { scrollToTop } from "./scroll";
import { fillText, sessionStyles, trackLabel, type Translate } from "./session-ui";

const SAVE_AFTER_MS = 800;

/** Case studies of a Track: the list, the papers beside the answers, the correction. */
export class LockLearnCaseView extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistantLike;
  @property({ attribute: false }) profile?: VisibleProfile;
  @property({ attribute: false }) dashboard?: DashboardResponse;

  @state() private trackId = "";
  @state() private list?: CaseList;
  @state() private mode: CaseCorrectionMode = "each";
  @state() private case?: CaseState;
  @state() private shown = "";
  @state() private unread: Record<string, string[]> = {};
  @state() private saving: "" | "saving" | "saved" | "failed" = "";
  @state() private papers = false;
  @state() private confirming = "";
  @state() private loading = false;
  @state() private errorMessage = "";

  private asked = "";
  /** What was typed on this device and is not on the server yet. */
  private typed: Record<string, Record<string, unknown>> = {};
  private waiting = new Set<string>();
  private saves: Promise<void> = Promise.resolve();
  private saveTimer?: ReturnType<typeof globalThis.setTimeout>;

  static styles = [
    sessionStyles,
    courseBlockStyles,
    css`
      :host([working]) {
        max-width: 1180px;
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

      .total {
        font: 700 var(--ll-text-title) / 1.25 var(--ll-font-display);
      }
    `,
  ];

  connectedCallback(): void {
    super.connectedCallback();
    document.addEventListener("visibilitychange", this.hidden_);
  }

  disconnectedCallback(): void {
    document.removeEventListener("visibilitychange", this.hidden_);
    void this.flush();
    super.disconnectedCallback();
  }

  /** The tab may never come back: save what is typed at once. */
  private readonly hidden_ = (): void => {
    if (document.visibilityState === "hidden") void this.flush();
  };

  private locale(): UiLanguage {
    return languageFallback(
      this.hass?.locale?.language ??
        this.hass?.language ??
        globalThis.navigator?.language ??
        "en",
    );
  }

  private readonly t: Translate = (key, values) => fillText(translate(this.locale(), key), values);

  private tracks(): DashboardTrack[] {
    return (this.dashboard?.tracks ?? []).filter((track) => track.has_cases === true);
  }

  protected willUpdate(changed: Map<PropertyKey, unknown>): void {
    if (changed.has("profile") && changed.get("profile") !== undefined) {
      const before = changed.get("profile") as VisibleProfile;
      if (before.profile_id !== this.profile?.profile_id) this.selectTrack("");
    }
    const tracks = this.tracks();
    if (!tracks.some((track) => track.track_id === this.trackId)) {
      this.selectTrack(tracks[0]?.track_id ?? "");
    }
    const wanted = `${this.profile?.profile_id ?? ""}|${this.trackId}`;
    if (this.trackId !== "" && this.hass !== undefined && wanted !== this.asked) {
      this.asked = wanted;
      void this.load();
    }
    this.toggleAttribute("working", this.case !== undefined);
  }

  private selectTrack(trackId: string): void {
    void this.flush();
    this.leave();
    this.trackId = trackId;
    this.asked = "";
    this.list = undefined;
  }

  private leave(): void {
    this.case = undefined;
    this.typed = {};
    this.unread = {};
    this.saving = "";
    this.papers = false;
    this.confirming = "";
  }

  private async load(): Promise<void> {
    if (this.hass === undefined || this.profile === undefined || this.trackId === "") return;
    const wanted = this.asked;
    this.errorMessage = "";
    try {
      const list = await getCases(this.hass, this.profile.profile_id, this.trackId);
      if (wanted === this.asked) this.list = list;
    } catch {
      if (wanted === this.asked) this.errorMessage = this.t("case.unavailable");
    }
  }

  // --- one case -------------------------------------------------------------

  private async run(action: () => Promise<void>): Promise<void> {
    if (this.loading) return;
    this.loading = true;
    this.errorMessage = "";
    try {
      await action();
    } catch (error) {
      if ((error as { code?: unknown })?.code === "locklearn/stale_session") {
        await this.refresh();
        this.errorMessage = this.t("case.changed");
      } else {
        this.errorMessage = this.t("case.failed");
      }
    } finally {
      this.loading = false;
    }
  }

  private start(caseId: string, restart = false): Promise<void> {
    return this.run(async () => {
      this.show(
        await startCase(this.hass!, this.profile!.profile_id, this.trackId, caseId, {
          correction: this.mode,
          restart,
        }),
      );
    });
  }

  private read(attemptId: string): Promise<void> {
    return this.run(async () => this.show(await getCase(this.hass!, attemptId)));
  }

  private show(found: CaseState): void {
    this.leave();
    this.case = found;
    this.shown = firstQuestion(found);
    scrollToTop(this);
  }

  /** Another device answered: take its answers, keep what is typed for the open questions. */
  private async refresh(): Promise<void> {
    if (this.hass === undefined || this.case === undefined) return;
    try {
      const found = await getCase(this.hass, this.case.attempt_id);
      this.accept({ case: found, unrecognized: {} });
      this.shown = firstQuestion(found);
    } catch {
      // The message already says that something went wrong.
    }
  }

  private accept(reply: CaseReply): void {
    for (const question of reply.case.questions) {
      if (question.status === "open") continue;
      delete this.typed[question.key];
      this.waiting.delete(question.key);
    }
    this.case = reply.case;
    this.unread = reply.unrecognized;
  }

  private async close(): Promise<void> {
    await this.flush();
    this.leave();
    this.errorMessage = "";
    scrollToTop(this);
    await this.load();
  }

  private go(key: string): void {
    void this.flush();
    this.shown = key;
    this.confirming = "";
    this.errorMessage = "";
    scrollToTop(this);
  }

  // --- drafts ---------------------------------------------------------------

  private type(key: string, answers: Record<string, unknown>): void {
    this.typed = { ...this.typed, [key]: answers };
    this.waiting.add(key);
    this.saving = "saving";
    globalThis.clearTimeout(this.saveTimer);
    this.saveTimer = globalThis.setTimeout(() => void this.flush(), SAVE_AFTER_MS);
  }

  /** One at a time, so that an older text never replaces a newer one. */
  private flush(): Promise<void> {
    globalThis.clearTimeout(this.saveTimer);
    this.saves = this.saves.then(() => this.save());
    return this.saves;
  }

  private async save(): Promise<void> {
    const { hass, case: open } = this;
    if (hass === undefined || open === undefined) return;
    const keys = [...this.waiting];
    this.waiting.clear();
    for (const key of keys) {
      const answers = this.typed[key];
      if (answers === undefined) continue;
      try {
        await saveCaseDraft(hass, open.attempt_id, key, answers);
      } catch (error) {
        if (this.case?.attempt_id !== open.attempt_id) return;
        if ((error as { code?: unknown })?.code === "locklearn/stale_session") {
          await this.refresh();
          this.errorMessage = this.t("case.changed");
          return;
        }
        // Tried again with the next key, or before leaving.
        this.waiting.add(key);
        this.saving = "failed";
      }
    }
    if (this.waiting.size === 0 && keys.length > 0) this.saving = "saved";
  }

  // --- answers --------------------------------------------------------------

  private desk(open: CaseState, question: CaseQuestion): ExerciseDesk {
    const { hass } = this;
    return {
      draft: draftOf(question, this.typed),
      unread: this.unread[question.key] ?? [],
      counts: question.counts,
      check: open.correction === "each" && open.current === question.key,
      disabled: open.status !== "open" || !canAnswerProfile(this.profile),
      busy: this.loading,
      changed: (answers) => this.type(question.key, answers),
      submit: (answers) =>
        void this.run(async () => {
          // The answer replaces the draft, once the drafts under way are kept.
          this.waiting.delete(question.key);
          await this.saves;
          this.accept(
            await answerCase(hass!, open.attempt_id, question.key, answers, this.locale()),
          );
        }),
      hint: () =>
        void this.run(async () => {
          await this.flush();
          this.accept({
            case: await revealCaseHint(hass!, open.attempt_id, question.key),
            unrecognized: this.unread,
          });
        }),
      reference: (fieldId) => getCaseReference(hass!, open.attempt_id, fieldId),
    };
  }

  private finish(open: CaseState): Promise<void> {
    return this.run(async () => {
      await this.flush();
      if (this.waiting.size > 0) throw new Error("not saved");
      this.confirming = "";
      const reply = await finishCase(this.hass!, open.attempt_id, this.locale());
      this.accept(reply);
      const unread = Object.keys(reply.unrecognized)[0];
      this.shown = unread ?? firstQuestion(reply.case);
      scrollToTop(this);
    });
  }

  // --- screens --------------------------------------------------------------

  protected render() {
    return html`<div class="screen">
      <section class="stack">
        ${this.case === undefined ? html`<h1>${this.t("case.title")}</h1>` : nothing}
        ${this.errorMessage === ""
          ? nothing
          : html`<div class="error" role="alert"><div>${this.errorMessage}</div></div>`}
        ${this.case === undefined ? this.renderList() : this.renderCase(this.case)}
      </section>
    </div>`;
  }

  private renderList() {
    const tracks = this.tracks();
    if (this.dashboard !== undefined && tracks.length === 0) {
      return html`<ll-card><p>${this.t("case.none")}</p></ll-card>`;
    }
    const list = this.list;
    const mayAnswer = canAnswerProfile(this.profile);
    return html`${tracks.length < 2
        ? nothing
        : html`<label class="field">
            <span>${this.t("lesson.track")}</span>
            <select
              @change=${(event: Event) =>
                this.selectTrack((event.currentTarget as HTMLSelectElement).value)}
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
      ${list === undefined
        ? this.errorMessage === ""
          ? html`<p class="muted">${this.t("case.loading")}</p>`
          : html`<div class="actions">
              <ll-button @click=${() => void this.load()}>${this.t("state.retry")}</ll-button>
            </div>`
        : html`${mayAnswer && list.cases.length > 0
              ? html`<label class="field">
                  <span>${this.t("case.correction")}</span>
                  <select
                    @change=${(event: Event) => {
                      this.mode = (event.currentTarget as HTMLSelectElement)
                        .value as CaseCorrectionMode;
                    }}
                  >
                    ${(["each", "end"] as const).map(
                      (mode) => html`<option value=${mode} ?selected=${mode === this.mode}>
                        ${this.t(`case.correction.${mode}`)}
                      </option>`,
                    )}
                  </select>
                </label>`
              : nothing}
            ${list.cases.map((item) => this.renderSummary(list, item, mayAnswer))}`}`;
  }

  private points(points: number | null, most: number): string {
    return this.t("case.pointsOf", {
      n: formatPoints(points ?? 0, this.locale()),
      max: formatPoints(most, this.locale()),
    });
  }

  private renderSummary(list: CaseList, item: CaseSummary, mayAnswer: boolean) {
    const period = validityText(item.validity, this.locale(), this.t);
    const { open, last } = item;
    return html`<ll-card>
      <div class="setup">
        <h2 lang=${list.language || nothing}>${item.title}</h2>
        <p class="muted">
          ${this.t("case.size", {
            n: item.question_count,
            points: formatPoints(item.max_points, this.locale()),
          })}
        </p>
        ${period === "" ? nothing : html`<p class="muted">${period}</p>`}
        ${open === null
          ? nothing
          : html`<p>${this.t("case.open", { n: open.written, total: item.question_count })}</p>`}
        ${last === null
          ? nothing
          : html`<p>${this.t("case.last", { points: this.points(last.points, last.max_points) })}</p>`}
        ${this.confirming === item.case_id
          ? html`<div class="notice" role="alert">
              <p>${this.t("case.restartBody")}</p>
              <div class="actions">
                <ll-button
                  variant="primary"
                  ?disabled=${this.loading}
                  @click=${() => void this.start(item.case_id, true)}
                  >${this.t("case.restart")}</ll-button
                >
                <ll-button @click=${() => (this.confirming = "")}
                  >${this.t("case.cancel")}</ll-button
                >
              </div>
            </div>`
          : html`<div class="actions">
              ${!mayAnswer
                ? nothing
                : html`<ll-button
                    variant="primary"
                    ?disabled=${this.loading}
                    @click=${() => void this.start(item.case_id)}
                    >${this.t(
                      open !== null ? "case.resume" : last !== null ? "case.again" : "case.start",
                    )}</ll-button
                  >`}
              ${mayAnswer && open !== null
                ? html`<ll-button variant="quiet" @click=${() => (this.confirming = item.case_id)}
                    >${this.t("case.restart")}</ll-button
                  >`
                : nothing}
              ${last === null
                ? nothing
                : html`<ll-button
                    variant="quiet"
                    ?disabled=${this.loading}
                    @click=${() => void this.read(last.attempt_id)}
                    >${this.t("case.readLast")}</ll-button
                  >`}
            </div>`}
      </div>
    </ll-card>`;
  }

  private renderCase(open: CaseState) {
    const question =
      open.questions.find((item) => item.key === this.shown) ?? open.questions[0];
    const index = open.questions.indexOf(question);
    const untouched = index === 0 && open.current === question.key;
    return html`<div class="head">
        <ll-button variant="quiet" @click=${() => void this.close()}
          >‹ ${this.t("case.title")}</ll-button
        >
        <ll-button
          class="open-papers"
          aria-haspopup="dialog"
          @click=${() => (this.papers = true)}
          >${this.t("case.openPapers")}</ll-button
        >
      </div>
      <h2 lang=${open.language}>${open.title}</h2>
      ${open.status === "finished" ? this.renderTotal(open) : nothing}
      ${this.renderSteps(open, question)}
      <div class="desk">
        <section class="papers ${untouched ? "first" : ""}" aria-label=${this.t("case.papers")}>
          ${this.renderPapers(open)}
        </section>
        <div class="stack">${this.renderQuestion(open, question, index)}</div>
      </div>
      <ll-sheet
        .heading=${this.t("case.papers")}
        .closeLabel=${this.t("common.close")}
        ?open=${this.papers}
        @ll-close=${() => (this.papers = false)}
      >
        ${this.papers ? html`<div class="papers">${this.renderPapers(open)}</div>` : nothing}
      </ll-sheet>`;
  }

  private renderTotal(open: CaseState) {
    return html`<ll-card lit>
      <div class="setup">
        <p class="total" role="status">${this.points(open.points, open.max_points)}</p>
        ${canAnswerProfile(this.profile)
          ? html`<div class="actions">
              <ll-button
                variant="primary"
                ?disabled=${this.loading}
                @click=${() => void this.start(open.case_id)}
                >${this.t("case.again")}</ll-button
              >
            </div>`
          : nothing}
      </div>
    </ll-card>`;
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
            ${open.status !== "open" || question.status !== "open" || this.saving === ""
              ? nothing
              : html`<span role="status">${this.t(`case.save.${this.saving}`)}</span>`}
          </div>
          <locklearn-exercise
            .hass=${this.hass}
            .exercise=${question.exercise}
            .desk=${this.desk(open, question)}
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
          ${waits && open.status === "open" && open.current !== question.key
            ? html`<p class="notice">${this.t("case.inOrder")}</p>`
            : nothing}
        </div>
      </ll-card>
      ${this.confirming === "finish" ? this.renderFinish(open) : nothing}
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
        ${open.status === "open" &&
        open.correction === "end" &&
        canAnswerProfile(this.profile) &&
        this.confirming !== "finish"
          ? html`<ll-button
              variant=${last ? "primary" : "quiet"}
              ?disabled=${this.loading}
              @click=${() => (this.confirming = "finish")}
              >${this.t("case.finish")}</ll-button
            >`
          : nothing}
      </nav>
      ${open.status === "open" && open.correction === "each" && pointsSoFar(open) > 0
        ? html`<p class="muted">
            ${this.t("case.soFar", { points: this.points(pointsSoFar(open), open.max_points) })}
          </p>`
        : nothing}`;
  }

  private renderFinish(open: CaseState) {
    const empty = emptyQuestions(open, this.typed);
    return html`<div class="notice" role="alert">
      <p>
        ${empty === 0
          ? this.t("case.finishBody")
          : this.t(empty === 1 ? "case.finishOneEmpty" : "case.finishEmpty", { n: empty })}
      </p>
      <div class="actions">
        <ll-button
          variant="primary"
          ?disabled=${this.loading}
          @click=${() => void this.finish(open)}
          >${this.t("case.finishNow")}</ll-button
        >
        <ll-button @click=${() => (this.confirming = "")}>${this.t("case.cancel")}</ll-button>
      </div>
    </div>`;
  }
}

if (
  globalThis.customElements !== undefined &&
  customElements.get("locklearn-case-view") === undefined
) {
  customElements.define("locklearn-case-view", LockLearnCaseView);
}

declare global {
  interface HTMLElementTagNameMap {
    "locklearn-case-view": LockLearnCaseView;
  }
}
