import { css, html, LitElement, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import { keyed } from "lit/directives/keyed.js";

import "./case-desk";
import type { CaseDeskActions } from "./case-desk";
import { DraftKeeper, isStale, type SaveStatus } from "./case-drafts";
import { emptyQuestions, formatPoints } from "./case-model";
import { languageFallback, translate, type UiLanguage } from "./i18n";
import { canAnswerProfile } from "./learn-model";
import { validityText } from "./lesson-model";
import {
  clockText,
  minutesToSay,
  missedQuestions,
  type PaperAttemptSummary,
  type PaperList,
  type PaperState,
  type PaperSummary,
} from "./paper-model";
import {
  finishPaper,
  getPaper,
  getPaperReference,
  getPapers,
  savePaperDraft,
  startPaper,
  type DashboardResponse,
  type DashboardTrack,
  type HomeAssistantLike,
  type VisibleProfile,
} from "./protocol";
import { scrollToTop } from "./scroll";
import { fillText, sessionStyles, trackLabel, type Translate } from "./session-ui";

const TICK_MS = 500;
/** The server closes a few seconds after the end: ask again until it has. */
const ASK_AGAIN_MS = 2000;

/**
 * Timed exams made of case studies. The other kind of exam sits in the slot, and steps
 * aside while one of these is on screen.
 */
export class LockLearnPaperView extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistantLike;
  @property({ attribute: false }) profile?: VisibleProfile;
  @property({ attribute: false }) dashboard?: DashboardResponse;

  @state() private trackId = "";
  @state() private list?: PaperList;
  @state() private labels = true;
  @state() private exam?: PaperState;
  @state() private current = 0;
  @state() private question = "";
  @state() private saving: SaveStatus = "";
  @state() private unread: Record<string, string[]>[] = [];
  @state() private left = 0;
  @state() private confirming: "" | "start" | "finish" | "unread" = "";
  @state() private wanted = "";
  @state() private otherRunning = false;
  @state() private loading = false;
  @state() private errorMessage = "";

  private asked = "";
  private keepers: DraftKeeper[] = [];
  private endsAt = 0;
  private timer?: ReturnType<typeof globalThis.setTimeout>;
  private closing = false;
  private askedAt = 0;

  static styles = [
    sessionStyles,
    css`
      :host([working]) {
        max-width: 1180px;
      }

      .total {
        font: 700 var(--ll-text-title) / 1.25 var(--ll-font-display);
      }

      .clock {
        font: 700 var(--ll-text-lead) / 1.2 var(--ll-font-display);
        font-variant-numeric: tabular-nums;
      }

      .clock.short {
        color: var(--ll-ko);
      }

      .lead {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--ll-space-2) var(--ll-space-3);
      }

      .parts {
        display: flex;
        flex-wrap: wrap;
        gap: var(--ll-space-2);
      }

      .parts button {
        min-height: 44px;
        padding: 0 var(--ll-space-4);
        border: 1px solid var(--ll-edge);
        border-radius: var(--ll-radius-pill);
        color: var(--ll-text);
        background: transparent;
        font: inherit;
        cursor: pointer;
      }

      .parts button[aria-current] {
        border-color: var(--ll-lamp);
        background: var(--ll-raised);
        font-weight: 700;
      }

      .hidden {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
    `,
  ];

  connectedCallback(): void {
    super.connectedCallback();
    document.addEventListener("visibilitychange", this.seen);
  }

  disconnectedCallback(): void {
    document.removeEventListener("visibilitychange", this.seen);
    globalThis.clearTimeout(this.timer);
    void this.flush();
    super.disconnectedCallback();
  }

  /** A phone stops the timers of a hidden page: save first, then ask for the time. */
  private readonly seen = (): void => {
    if (document.visibilityState === "hidden") void this.flush();
    else if (this.exam?.status === "open") void this.refresh();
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
    return (this.dashboard?.tracks ?? []).filter((track) => track.has_exam_papers === true);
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
    this.toggleAttribute("working", this.exam !== undefined);
  }

  protected updated(changed: Map<PropertyKey, unknown>): void {
    if (!changed.has("exam")) return;
    const before = changed.get("exam") as PaperState | undefined;
    const running = this.exam?.status === "open";
    if ((before?.status === "open") === running) return;
    // The menu steps aside during an exam.
    this.dispatchEvent(
      new CustomEvent("locklearn-session-active", {
        detail: { active: running },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private selectTrack(trackId: string): void {
    void this.flush();
    this.leave();
    this.trackId = trackId;
    this.asked = "";
    this.list = undefined;
  }

  private leave(): void {
    globalThis.clearTimeout(this.timer);
    this.exam = undefined;
    this.keepers = [];
    this.unread = [];
    this.confirming = "";
    this.saving = "";
    this.closing = false;
  }

  private async load(): Promise<void> {
    if (this.hass === undefined || this.profile === undefined || this.trackId === "") return;
    const wanted = this.asked;
    this.errorMessage = "";
    try {
      const list = await getPapers(this.hass, this.profile.profile_id, this.trackId);
      if (wanted === this.asked) this.list = list;
    } catch {
      if (wanted === this.asked) this.errorMessage = this.t("paper.unavailable");
    }
  }

  // --- one exam -------------------------------------------------------------

  private async run(action: () => Promise<void>): Promise<void> {
    if (this.loading) return;
    this.loading = true;
    this.errorMessage = "";
    try {
      await action();
    } catch (error) {
      if (isStale(error)) await this.refresh();
      else this.errorMessage = this.t("case.failed");
    } finally {
      this.loading = false;
    }
  }

  private start(paper: PaperSummary): Promise<void> {
    return this.run(async () => {
      this.show(
        await startPaper(this.hass!, this.profile!.profile_id, this.trackId, paper.exam_paper_id, {
          labels: this.labels,
          language: this.locale(),
        }),
      );
    });
  }

  private read(attemptId: string): Promise<void> {
    return this.run(async () => this.show(await getPaper(this.hass!, attemptId)));
  }

  private show(found: PaperState): void {
    this.leave();
    this.keepers = found.parts.map((_open, part) => this.keeper(found.attempt_id, part));
    this.accept(found);
    this.place(0);
    scrollToTop(this);
  }

  private accept(found: PaperState): void {
    const wasOpen = this.exam?.status === "open";
    this.exam = found;
    globalThis.clearTimeout(this.timer);
    if (found.status === "open") {
      this.endsAt = performance.now() + found.remaining_seconds * 1000;
      this.left = found.remaining_seconds;
      this.wait();
      return;
    }
    this.closing = false;
    this.confirming = "";
    this.keepers = found.parts.map((_open, part) => this.keeper(found.attempt_id, part));
    this.unread = [];
    if (!wasOpen) return;
    this.place(0);
    scrollToTop(this);
  }

  private keeper(attemptId: string, part: number): DraftKeeper {
    const keeper: DraftKeeper = new DraftKeeper(
      (key, answers) => savePaperDraft(this.hass!, attemptId, part, key, answers),
      () => {
        if (keeper === this.keepers[this.current]) this.saving = keeper.status;
      },
      () => {
        if (this.exam?.attempt_id === attemptId) void this.refresh();
      },
    );
    return keeper;
  }

  private async flush(): Promise<boolean> {
    const saved = await Promise.all(this.keepers.map((keeper) => keeper.flush()));
    return saved.every(Boolean);
  }

  private async refresh(): Promise<void> {
    const attemptId = this.exam?.attempt_id;
    if (this.hass === undefined || attemptId === undefined) return;
    this.askedAt = performance.now();
    try {
      const found = await getPaper(this.hass, attemptId);
      if (this.exam?.attempt_id === attemptId) this.accept(found);
    } catch {
      // Asked again by the clock.
    }
  }

  /** One beat of the clock on screen: the next one only while this exam is open. */
  private wait(): void {
    globalThis.clearTimeout(this.timer);
    this.timer = globalThis.setTimeout(() => {
      if (!this.isConnected || this.exam?.status !== "open") return;
      this.wait();
      this.tick();
    }, TICK_MS);
  }

  private tick(): void {
    this.left = Math.max(0, (this.endsAt - performance.now()) / 1000);
    if (this.left > 0) return;
    if (!this.closing) {
      // What was just typed still counts for a few seconds.
      this.closing = true;
      this.askedAt = performance.now();
      void this.flush();
      return;
    }
    if (performance.now() - this.askedAt > ASK_AGAIN_MS) void this.refresh();
  }

  private go(part: number, question?: string): void {
    this.place(part, question);
    void this.updateComplete.then(() =>
      this.renderRoot.querySelector("locklearn-case-desk")?.reveal(),
    );
  }

  private place(part: number, question?: string): void {
    void this.keepers[this.current]?.flush();
    this.current = part;
    this.question = question ?? this.exam?.parts[part]?.questions[0]?.key ?? "";
    this.saving = this.keepers[part]?.status ?? "";
    this.confirming = "";
  }

  private async close(): Promise<void> {
    await this.flush();
    this.leave();
    this.errorMessage = "";
    scrollToTop(this);
    await this.load();
  }

  private finish(force: boolean): Promise<void> {
    return this.run(async () => {
      const { exam } = this;
      if (exam === undefined) return;
      if (!(await this.flush())) throw new Error("not saved");
      const reply = await finishPaper(this.hass!, exam.attempt_id, force);
      const [first] = reply.unrecognized;
      if (first === undefined) {
        this.accept(reply.exam);
        return;
      }
      this.unread = exam.parts.map((_open, part) =>
        Object.fromEntries(
          reply.unrecognized
            .filter((item) => item.part === part)
            .map((item) => [item.question_key, item.fields]),
        ),
      );
      this.go(first.part, first.question_key);
      this.confirming = "unread";
    });
  }

  // --- screens --------------------------------------------------------------

  protected render() {
    const { exam } = this;
    return html`<section class="stack">
      ${this.errorMessage === ""
        ? nothing
        : html`<div class="error" role="alert"><div>${this.errorMessage}</div></div>`}
      ${exam !== undefined
        ? this.renderExam(exam)
        : this.tracks().length === 0 || this.otherRunning
          ? nothing
          : this.renderList()}
      <div
        ?hidden=${exam !== undefined}
        @locklearn-session-active=${(event: CustomEvent<{ active: boolean }>) => {
          this.otherRunning = event.detail.active;
        }}
      >
        <slot></slot>
      </div>
    </section>`;
  }

  private renderList() {
    const tracks = this.tracks();
    const { list } = this;
    return html`<h1>${this.t("paper.title")}</h1>
      ${tracks.length < 2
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
          ? html`<p class="muted">${this.t("paper.loading")}</p>`
          : html`<div class="actions">
              <ll-button @click=${() => void this.load()}>${this.t("state.retry")}</ll-button>
            </div>`
        : list.papers.map((paper) => this.renderSummary(list, paper))}`;
  }

  /** "15 of 20" out of the scale of the paper, or its points. */
  private mark(result: PaperAttemptSummary | PaperState): string {
    const [n, max] =
      result.mark !== null && result.scale !== null
        ? [result.mark, result.scale]
        : [result.points ?? 0, result.max_points];
    return this.t("paper.markOf", {
      n: formatPoints(n, this.locale()),
      max: formatPoints(max, this.locale()),
    });
  }

  private date(value: string): string {
    return new Intl.DateTimeFormat(this.locale(), {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: this.profile?.timezone,
    }).format(new Date(value));
  }

  private renderSummary(list: PaperList, paper: PaperSummary) {
    const period = validityText(paper.validity, this.locale(), this.t);
    const mayAnswer = canAnswerProfile(this.profile);
    const asked = this.confirming === "start" && this.wanted === paper.exam_paper_id;
    return html`<ll-card>
      <div class="setup">
        <h2 lang=${list.language || nothing}>${paper.title}</h2>
        <p class="muted">
          ${this.t("paper.size", {
            minutes: paper.duration_minutes,
            parts: paper.part_count,
            n: paper.question_count,
            points: formatPoints(paper.max_points, this.locale()),
          })}
        </p>
        ${period === "" ? nothing : html`<p class="muted">${period}</p>`}
        ${asked
          ? html`<div class="notice" role="alert">
              <p>${this.t("paper.startBody", { minutes: paper.duration_minutes })}</p>
              ${paper.labels
                ? html`<label class="choice">
                    <input
                      type="checkbox"
                      .checked=${this.labels}
                      @change=${(event: Event) => {
                        this.labels = (event.currentTarget as HTMLInputElement).checked;
                      }}
                    />
                    <span>${this.t("paper.labels")}</span>
                  </label>`
                : nothing}
              <div class="actions">
                <ll-button
                  variant="primary"
                  ?disabled=${this.loading}
                  @click=${() => void this.start(paper)}
                  >${this.t("paper.startNow")}</ll-button
                >
                <ll-button @click=${() => (this.confirming = "")}
                  >${this.t("case.cancel")}</ll-button
                >
              </div>
            </div>`
          : paper.open !== null
            ? html`<p>${this.t("paper.open", { date: this.date(paper.open.ends_at_utc) })}</p>
                <div class="actions">
                  <ll-button
                    variant="primary"
                    ?disabled=${this.loading}
                    @click=${() => void this.read(paper.open!.attempt_id)}
                    >${this.t("paper.resume")}</ll-button
                  >
                </div>`
            : mayAnswer
              ? html`<div class="actions">
                  <ll-button
                    variant="primary"
                    @click=${() => {
                      this.wanted = paper.exam_paper_id;
                      this.confirming = "start";
                    }}
                    >${this.t("paper.start")}</ll-button
                  >
                </div>`
              : nothing}
        ${paper.results.length === 0
          ? nothing
          : html`<h3>${this.t("paper.results")}</h3>
              <ul class="options">
                ${paper.results.map(
                  (result) => html`<li>
                    <button
                      class="option"
                      ?disabled=${this.loading}
                      @click=${() => void this.read(result.attempt_id)}
                    >
                      <span>${this.date(result.started_at_utc)}</span>
                      <small>${this.mark(result)}</small>
                    </button>
                  </li>`,
                )}
              </ul>`}
      </div>
    </ll-card>`;
  }

  private actions(exam: PaperState, part: number): CaseDeskActions {
    return {
      go: (key) => this.go(part, key),
      reference: (fieldId) => getPaperReference(this.hass!, exam.attempt_id, part, fieldId),
    };
  }

  private renderExam(exam: PaperState) {
    const open = exam.parts[this.current];
    const running = exam.status === "open";
    const over = running && this.closing;
    const mayAnswer = canAnswerProfile(this.profile) && !over;
    const last = open.questions.at(-1)?.key === this.question;
    const nextPart = this.current + 1 < exam.parts.length;
    const said = running ? minutesToSay(this.left) : null;
    return html`<h1 lang=${exam.language}>${exam.title}</h1>
      <p class="hidden" role="status">
        ${said === null ? "" : this.t(said === 1 ? "paper.oneMinute" : "paper.fiveMinutes")}
      </p>
      ${over ? html`<div class="notice" role="alert">${this.t("paper.timeUp")}</div>` : nothing}
      ${exam.parts.length < 2
        ? nothing
        : html`<nav class="parts" aria-label=${this.t("paper.parts")}>
            ${exam.parts.map(
              (item, part) => html`<button
                aria-current=${part === this.current ? "step" : nothing}
                title=${item.title}
                @click=${() => this.go(part)}
              >
                ${this.t("paper.part", { n: part + 1 })}
              </button>`,
            )}
          </nav>`}
      ${keyed(
        `${open.attempt_id}`,
        html`<locklearn-case-desk
          exam
          .hass=${this.hass}
          .case=${open}
          .question=${this.question}
          .drafts=${this.keepers[this.current]}
          .actions=${this.actions(exam, this.current)}
          .unread=${this.unread[this.current] ?? {}}
          .saving=${this.saving}
          .busy=${this.loading}
          .mayAnswer=${mayAnswer}
          .language=${this.locale()}
        >
          <div slot="head" class="lead">
            <ll-button variant="quiet" @click=${() => void this.close()}
              >‹ ${this.t(running ? "paper.leave" : "paper.back")}</ll-button
            >
            ${running
              ? html`<span
                  class="clock ${this.left <= 300 ? "short" : ""}"
                  role="timer"
                  aria-label=${this.t("paper.left", { time: clockText(this.left) })}
                  >${clockText(this.left)}</span
                >`
              : nothing}
          </div>
          ${running ? nothing : this.renderResult(exam)}
          ${this.confirming === "finish" || this.confirming === "unread"
            ? this.renderFinish(exam)
            : nothing}
          ${last && nextPart
            ? html`<ll-button slot="end" variant="primary" @click=${() => this.go(this.current + 1)}
                >${this.t("paper.nextPart")}</ll-button
              >`
            : nothing}
          ${running && mayAnswer && this.confirming !== "finish" && this.confirming !== "unread"
            ? html`<ll-button
                slot="end"
                variant=${last && !nextPart ? "primary" : "quiet"}
                ?disabled=${this.loading}
                @click=${() => (this.confirming = "finish")}
                >${this.t("paper.finish")}</ll-button
              >`
            : nothing}
        </locklearn-case-desk>`,
      )}`;
  }

  private renderFinish(exam: PaperState) {
    const empty = exam.parts.reduce(
      (sum, open, part) => sum + emptyQuestions(open, this.keepers[part]?.typed ?? {}),
      0,
    );
    const unread = this.confirming === "unread";
    return html`<div slot="notice" class="notice" role="alert">
      <p>
        ${unread
          ? this.t("paper.unread")
          : empty === 0
            ? this.t("case.finishBody")
            : this.t(empty === 1 ? "case.finishOneEmpty" : "case.finishEmpty", { n: empty })}
      </p>
      <div class="actions">
        <ll-button
          variant=${unread ? "secondary" : "primary"}
          ?disabled=${this.loading}
          @click=${() => void this.finish(unread)}
          >${this.t(unread ? "paper.finishAnyway" : "paper.finishNow")}</ll-button
        >
        <ll-button @click=${() => (this.confirming = "")}
          >${this.t(unread ? "paper.correctFirst" : "case.cancel")}</ll-button
        >
      </div>
    </div>`;
  }

  private renderResult(exam: PaperState) {
    const missed = missedQuestions(exam);
    const notes = [
      ...(exam.end_reason === "time_up" ? [this.t("paper.endedByTime")] : []),
      // Without a scale, or with the same one, the mark already says it.
      ...(exam.scale === null || exam.scale === exam.max_points
        ? []
        : [
            this.t("case.pointsOf", {
              n: formatPoints(exam.points ?? 0, this.locale()),
              max: formatPoints(exam.max_points, this.locale()),
            }),
          ]),
    ];
    return html`<ll-card slot="total" lit>
      <div class="setup">
        <p class="total" role="status">${this.mark(exam)}</p>
        ${notes.length === 0 ? nothing : html`<p class="muted">${notes.join(" ")}</p>`}
        ${missed.length === 0
          ? html`<p>${this.t("paper.noMistake")}</p>`
          : html`<h3>${this.t("paper.review")}</h3>
              <ul class="options">
                ${missed.map(
                  (item) => html`<li>
                    <button
                      class="option"
                      @click=${() => this.go(item.part, item.question.key)}
                    >
                      <span
                        >${exam.parts.length < 2
                          ? nothing
                          : `${this.t("paper.part", { n: item.part + 1 })} · `}<span
                          lang=${exam.language}
                          >${item.question.exercise.title}</span
                        ></span
                      >
                      <small
                        >${this.t("case.pointsOf", {
                          n: formatPoints(item.question.points ?? 0, this.locale()),
                          max: formatPoints(item.question.max_points, this.locale()),
                        })}</small
                      >
                    </button>
                  </li>`,
                )}
              </ul>`}
      </div>
    </ll-card>`;
  }
}

if (
  globalThis.customElements !== undefined &&
  customElements.get("locklearn-paper-view") === undefined
) {
  customElements.define("locklearn-paper-view", LockLearnPaperView);
}

declare global {
  interface HTMLElementTagNameMap {
    "locklearn-paper-view": LockLearnPaperView;
  }
}
