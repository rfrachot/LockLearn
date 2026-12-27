import { LitElement, css, html, nothing } from "lit";
import { property, state } from "lit/decorators.js";

import "./concerned-cards";

import {
  contentRendererStyles,
  interactiveAccessibilityStyles,
  renderContentBlock,
} from "./content-renderer";
import { languageFallback, translate, type UiLanguage } from "./i18n";
import { findReadyAlternative, type ReadyAlternative } from "./next-action";
import { preferredQuizFormat } from "./orientation-model";
import { navigateToRoute } from "./router";
import {
  canQuizProfile,
  canReportFreeText,
  isChoiceQuiz,
  isResumableQuizSession,
  quizPayload,
} from "./quiz-model";
import {
  armReadyReminder,
  cancelReadyReminder,
  completeSession,
  evaluateQuizAnswer,
  getReadyReminderStatus,
  getSession,
  getSessionAvailability,
  listNotificationTargets,
  reportFreeTextShouldBeAccepted,
  reportQuestion,
  startCalibrationFollowup,
  startLearnSession,
  startQuizSession,
  submitQuizAnswer,
  type ConcernedCardsFilter,
  type DashboardResponse,
  type DashboardTrack,
  type HomeAssistantLike,
  type QuizFeedback,
  type QuizFormat,
  type QuizQuestionPayload,
  type ReadyReminderStatus,
  type SessionAvailability,
  type SessionQuestion,
  type SessionState,
  type VisibleProfile,
} from "./protocol";

function nowMs(): number {
  return globalThis.performance?.now() ?? Date.now();
}

export class LockLearnQuizView extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistantLike;
  @property({ attribute: false }) profile?: VisibleProfile;
  @property({ attribute: false }) dashboard?: DashboardResponse;
  @property({ attribute: false }) externalSession?: SessionState;

  @state() private trackId = "";
  @state() private format: QuizFormat = "mixed";
  @state() private session?: SessionState;
  @state() private loading = false;
  @state() private errorMessage = "";
  @state() private notice = "";
  @state() private feedback?: QuizFeedback;
  @state() private pendingAnswer?: Record<string, unknown>;
  @state() private pendingSession?: SessionState;
  @state() private freeText = "";
  @state() private hintUsed = false;
  @state() private availability?: SessionAvailability;
  @state() private reminder?: ReadyReminderStatus;
  @state() private submissionSlow = false;
  @state() private retryRequest?: {
    session: SessionState;
    questionId: string;
    answer: Record<string, unknown>;
  };
  @state() private concernedFilter?: ConcernedCardsFilter;
  @state() private readyAlternative?: ReadyAlternative;
  @state() private hasNotificationTarget = false;

  private questionStartedAt = nowMs();
  private questionId: string | null = null;
  private formatSource = "";
  private nextDueTimer?: ReturnType<typeof globalThis.setTimeout>;
  private submissionTimer?: ReturnType<typeof globalThis.setTimeout>;
  private readonly refreshOnReturn = () => {
    if (document.visibilityState === "visible") void this.refreshAvailability();
  };

  static styles = css`
    ${contentRendererStyles}
    ${interactiveAccessibilityStyles}

    :host {
      display: block;
      min-width: 0;
      max-width: 100%;
    }

    .quiz-shell,
    .quiz-card,
    .toolbar,
    .actions,
    .options,
    .feedback,
    label {
      box-sizing: border-box;
      min-width: 0;
      max-width: 100%;
    }

    .quiz-shell {
      display: grid;
      gap: 16px;
    }

    .toolbar,
    .actions {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 10px;
    }

    .toolbar {
      justify-content: space-between;
      padding: 16px;
      border: 1px solid var(--ll-line);
      border-radius: 12px;
      background: var(--ll-surface);
    }

    .toolbar-fields {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      min-width: 0;
    }

    label {
      display: grid;
      gap: 6px;
      color: var(--ll-muted);
      font-size: 0.82rem;
    }

    select,
    input {
      box-sizing: border-box;
      min-width: 0;
      max-width: 100%;
      border: 1px solid var(--ll-edge);
      border-radius: 8px;
      color: var(--ll-text);
      background: var(--ll-surface);
      font: inherit;
    }

    select {
      min-width: 180px;
      padding: 9px;
    }

    input {
      width: 100%;
      padding: 11px;
    }

    button {
      box-sizing: border-box;
      max-width: 100%;
      min-height: 42px;
      padding: 9px 14px;
      border: 1px solid var(--ll-edge);
      border-radius: 9px;
      color: var(--ll-text);
      background: var(--ll-raised);
      font: inherit;
      cursor: pointer;
    }

    button.primary {
      border-color: var(--ll-lamp);
      color: var(--ll-on-lamp);
      background: var(--ll-lamp);
    }

    button:disabled {
      cursor: not-allowed;
      opacity: 0.55;
    }

    .quiz-card {
      display: grid;
      gap: 18px;
      padding: clamp(18px, 4vw, 32px);
      border-radius: 14px;
      background: var(--ll-surface);
      box-shadow: none;
    }

    .progress {
      display: flex;
      justify-content: space-between;
      gap: 12px;
      color: var(--ll-muted);
      font-size: 0.85rem;
    }

    .format-label {
      color: var(--ll-muted);
      font-size: 0.85rem;
      font-weight: 650;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }

    .prompt {
      min-height: 110px;
      display: grid;
      place-items: center;
      overflow-wrap: anywhere;
      font-size: clamp(1.5rem, 6vw, 3rem);
      line-height: 1.25;
      text-align: center;
    }

    .context,
    .hint,
    .feedback,
    .notice,
    .error {
      padding: 12px;
      border-radius: 9px;
      background: var(--ll-raised);
      line-height: 1.5;
    }

    .error {
      color: var(--ll-ko);
    }

    .options {
      min-height: 190px;
      align-content: start;
      display: grid;
      gap: 10px;
    }

    .option {
      width: 100%;
      text-align: left;
      overflow-wrap: anywhere;
    }

    .feedback {
      min-height: 190px;
      align-content: start;
    }

    .availability-card {
      display: grid;
      gap: 16px;
    }

    .availability-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      padding-top: 4px;
    }

    .feedback-title {
      margin: 0 0 6px;
      font-weight: 700;
    }

    .feedback-detail {
      margin: 6px 0 0;
    }

    .free-text-form {
      min-height: 190px;
      align-content: start;
      display: grid;
      gap: 10px;
    }

    dl {
      display: grid;
      grid-template-columns: minmax(170px, auto) 1fr;
      gap: 6px 12px;
      margin: 12px 0 0;
    }

    dt {
      color: var(--ll-muted);
    }

    dd {
      margin: 0;
      font-weight: 650;
    }

    @media (max-width: 600px) {
      .toolbar,
      .toolbar-fields,
      .actions {
        align-items: stretch;
        flex-direction: column;
        width: 100%;
      }

      select,
      input,
      button {
        width: 100%;
        min-width: 0;
        max-width: 100%;
      }

      .prompt { min-height: 80px; }
      .options, .free-text-form, .feedback { min-height: 150px; }

      .progress {
        flex-direction: column;
        gap: 4px;
      }
    }
  `;

  connectedCallback(): void {
    super.connectedCallback();
    globalThis.addEventListener("focus", this.refreshOnReturn);
    globalThis.addEventListener("online", this.refreshOnReturn);
    globalThis.addEventListener("pageshow", this.refreshOnReturn);
    document.addEventListener("visibilitychange", this.refreshOnReturn);
  }

  disconnectedCallback(): void {
    if (this.nextDueTimer !== undefined) globalThis.clearTimeout(this.nextDueTimer);
    if (this.submissionTimer !== undefined) globalThis.clearTimeout(this.submissionTimer);
    globalThis.removeEventListener("focus", this.refreshOnReturn);
    globalThis.removeEventListener("online", this.refreshOnReturn);
    globalThis.removeEventListener("pageshow", this.refreshOnReturn);
    document.removeEventListener("visibilitychange", this.refreshOnReturn);
    super.disconnectedCallback();
  }

  protected willUpdate(changed: Map<PropertyKey, unknown>): void {
    if (!changed.has("profile")) return;
    // Refreshing the same Profile must not undo a choice made on this screen.
    const preferred = preferredQuizFormat(this.profile);
    const source = `${this.profile?.profile_id ?? ""}:${preferred}`;
    if (source === this.formatSource) return;
    this.formatSource = source;
    this.format = preferred;
  }

  protected updated(changed: Map<PropertyKey, unknown>): void {
    if (changed.has("profile") || changed.has("dashboard")) {
      const available = this.tracks();
      if (!available.some((track) => track.track_id === this.trackId)) {
        this.trackId = available[0]?.track_id ?? "";
      }
      if (changed.has("profile")) {
        this.session = undefined;
        this.resetQuestionUi();
      }
      void this.refreshAvailability();
    }
    if (
      changed.has("externalSession") &&
      this.externalSession !== undefined &&
      this.profile !== undefined &&
      this.externalSession.profile_id === this.profile.profile_id &&
      ["quiz", "calibration"].includes(this.externalSession.type)
    ) {
      this.trackId = this.externalSession.track_id ?? this.trackId;
      this.applySession(this.externalSession);
      this.notice = this.externalSession.type === "calibration"
        ? this.t("quiz.calibrationStarted")
        : this.t("quiz.reloaded");
      this.dispatchEvent(new CustomEvent("locklearn-session-handoff-consumed", {
        bubbles: true,
        composed: true,
      }));
    }
  }

  private locale(): UiLanguage {
    const locale =
      this.hass?.locale?.language ??
      this.hass?.language ??
      globalThis.navigator?.language ??
      "en";
    return languageFallback(locale);
  }

  private t(key: Parameters<typeof translate>[1]): string {
    return translate(this.locale(), key);
  }

  private tracks(): DashboardTrack[] {
    return this.dashboard?.tracks ?? [];
  }

  private selectedTrack(): DashboardTrack | undefined {
    return this.tracks().find((track) => track.track_id === this.trackId);
  }

  private setTrack(event: Event): void {
    const target = event.currentTarget;
    if (!(target instanceof HTMLSelectElement)) return;
    this.trackId = target.value;
    this.session = undefined;
    this.errorMessage = "";
    this.resetQuestionUi();
    void this.refreshAvailability();
  }

  private setFormat(event: Event): void {
    const target = event.currentTarget;
    if (!(target instanceof HTMLSelectElement)) return;
    this.format = target.value as QuizFormat;
    this.session = undefined;
    this.errorMessage = "";
    this.resetQuestionUi();
  }

  private resetQuestionUi(): void {
    this.feedback = undefined;
    this.pendingAnswer = undefined;
    this.pendingSession = undefined;
    this.freeText = "";
    this.hintUsed = false;
    this.notice = "";
    this.questionStartedAt = nowMs();
    this.questionId = this.session?.current_question?.question_id ?? null;
  }

  private applySession(session: SessionState): void {
    const nextQuestionId = session.current_question?.question_id ?? null;
    const changed = nextQuestionId !== this.questionId;
    this.session = session;
    if (changed) this.resetQuestionUi();
  }

  private async refreshAvailability(): Promise<void> {
    if (
      this.hass === undefined ||
      this.profile === undefined ||
      this.trackId === ""
    ) {
      this.availability = undefined;
      return;
    }
    try {
      this.availability = await getSessionAvailability(
        this.hass,
        this.profile.profile_id,
        this.trackId,
        "quiz",
      );
      this.readyAlternative = this.availability.available_now === 0
        ? await findReadyAlternative(this.hass, this.dashboard, this.trackId, "quiz")
        : undefined;
      this.reminder = await getReadyReminderStatus(
        this.hass,
        this.profile.profile_id,
        this.trackId,
        "quiz",
      );
      this.hasNotificationTarget = (
        await listNotificationTargets(this.hass, this.profile.profile_id)
      ).some((target) => target.enabled);
      if (this.nextDueTimer !== undefined) globalThis.clearTimeout(this.nextDueTimer);
      const nextDue = this.availability.next_available_at_utc;
      if (nextDue !== null) {
        const delay = Date.parse(nextDue) - Date.now();
        if (delay > 0 && delay < 2_147_000_000) {
          this.nextDueTimer = globalThis.setTimeout(() => {
            this.nextDueTimer = undefined;
            void this.refreshAvailability();
          }, delay + 250);
        }
      }
    } catch {
      this.availability = undefined;
      this.readyAlternative = undefined;
    }
  }

  private async openReadyAlternative(): Promise<void> {
    if (
      this.hass === undefined ||
      this.profile === undefined ||
      this.readyAlternative === undefined
    ) return;
    const alternative = this.readyAlternative;
    this.loading = true;
    this.errorMessage = "";
    try {
      if (alternative.mode === "quiz") {
        this.trackId = alternative.trackId;
        this.session = undefined;
        this.resetQuestionUi();
        this.applySession(await startQuizSession(
          this.hass,
          this.profile.profile_id,
          alternative.trackId,
          undefined,
          this.format,
        ));
        await this.refreshAvailability();
        return;
      }
      const session = await startLearnSession(
        this.hass,
        this.profile.profile_id,
        alternative.trackId,
      );
      this.dispatchEvent(new CustomEvent("locklearn-open-session", {
        detail: { session },
        bubbles: true,
        composed: true,
      }));
    } catch (error) {
      this.errorMessage = error instanceof Error ? error.message : String(error);
    } finally {
      this.loading = false;
    }
  }

  private dueLabel(value: string | null): string {
    if (value === null) return "";
    const due = new Date(value);
    if (Number.isNaN(due.getTime())) return "";
    const minutes = Math.max(1, Math.ceil((due.getTime() - Date.now()) / 60_000));
    const time = new Intl.DateTimeFormat(this.locale(), { timeStyle: "short" }).format(due);
    return `${time} · ${this.t("quiz.inAbout")} ${minutes} min`;
  }

  private nextQuizAvailableLabel(): string {
    return this.locale() === "fr"
      ? "Prochaine carte disponible pour un quiz"
      : "Next card available for a quiz";
  }

  private elapsedMs(): number {
    return Math.max(0, Math.round(nowMs() - this.questionStartedAt));
  }

  private beginSubmissionWatch(): void {
    this.submissionSlow = false;
    if (this.submissionTimer !== undefined) globalThis.clearTimeout(this.submissionTimer);
    this.submissionTimer = globalThis.setTimeout(() => {
      this.submissionTimer = undefined;
      this.submissionSlow = true;
    }, 8000);
  }

  private endSubmissionWatch(): void {
    if (this.submissionTimer !== undefined) globalThis.clearTimeout(this.submissionTimer);
    this.submissionTimer = undefined;
    this.submissionSlow = false;
  }

  private async verifySubmission(): Promise<void> {
    if (this.hass === undefined || this.session === undefined) return;
    try {
      const basis = this.retryRequest?.session ?? this.session;
      const canonical = await getSession(this.hass, basis.id);
      const advanced =
        canonical.version !== basis.version ||
        canonical.current_question?.question_id !== basis.current_question?.question_id;
      this.applySession(canonical);
      if (advanced) {
        this.loading = false;
        this.retryRequest = undefined;
        this.endSubmissionWatch();
        this.notice = this.t("quiz.answerApplied");
      } else {
        this.loading = false;
        this.submissionSlow = true;
        this.notice = this.t("quiz.answerNotConfirmed");
      }
    } catch (error) {
      this.errorMessage = error instanceof Error ? error.message : String(error);
    }
  }

  private async retrySubmission(): Promise<void> {
    if (this.hass === undefined || this.retryRequest === undefined) return;
    const request = this.retryRequest;
    this.loading = true;
    this.errorMessage = "";
    try {
      const canonical = await getSession(this.hass, request.session.id);
      const stillCurrent =
        canonical.version === request.session.version &&
        canonical.current_question?.question_id === request.questionId;
      if (!stillCurrent) {
        this.applySession(canonical);
        this.retryRequest = undefined;
        this.endSubmissionWatch();
        this.notice = this.t("quiz.answerApplied");
        return;
      }
      const result = await submitQuizAnswer(
        this.hass,
        request.session,
        request.questionId,
        request.answer,
      );
      this.feedback = result.feedback;
      this.pendingSession = result.session;
      this.retryRequest = undefined;
      this.retryRequest = undefined;
      this.endSubmissionWatch();
    } catch (error) {
      await this.recover(error);
    } finally {
      this.loading = false;
    }
  }

  private async armReminder(): Promise<void> {
    if (this.hass === undefined || this.profile === undefined || this.trackId === "") return;
    this.loading = true;
    this.errorMessage = "";
    try {
      this.reminder = await armReadyReminder(this.hass, this.profile.profile_id, this.trackId, "quiz");
      this.notice = this.t("quiz.reminderArmed");
    } catch (error) {
      this.errorMessage = error instanceof Error ? error.message : String(error);
    } finally {
      this.loading = false;
    }
  }

  private async cancelReminder(): Promise<void> {
    if (this.hass === undefined || this.profile === undefined || this.trackId === "") return;
    this.loading = true;
    try {
      this.reminder = await cancelReadyReminder(this.hass, this.profile.profile_id, this.trackId, "quiz");
      this.notice = this.t("quiz.reminderCancelled");
    } finally {
      this.loading = false;
    }
  }
  private async start(): Promise<void> {
    if (
      this.hass === undefined ||
      this.profile === undefined ||
      this.trackId === "" ||
      !canQuizProfile(this.profile)
    ) return;
    this.loading = true;
    this.errorMessage = "";
    try {
      this.applySession(
        await startQuizSession(
          this.hass,
          this.profile.profile_id,
          this.trackId,
          undefined,
          this.format,
        ),
      );
      await this.refreshAvailability();
    } catch (error) {
      this.errorMessage = error instanceof Error ? error.message : String(error);
    } finally {
      this.loading = false;
    }
  }

  private async resume(): Promise<void> {
    const last = this.selectedTrack()?.last_session;
    if (this.hass === undefined || !isResumableQuizSession(last)) return;
    this.loading = true;
    this.errorMessage = "";
    try {
      this.applySession(await getSession(this.hass, last.session_id));
      await this.refreshAvailability();
    } catch (error) {
      this.errorMessage = error instanceof Error ? error.message : String(error);
    } finally {
      this.loading = false;
    }
  }

  private async recover(error: unknown): Promise<void> {
    if (this.hass !== undefined && this.session !== undefined) {
      try {
        this.applySession(await getSession(this.hass, this.session.id));
        this.notice = this.t("quiz.reloaded");
        return;
      } catch {
        // Preserve the original error.
      }
    }
    this.errorMessage = error instanceof Error ? error.message : String(error);
  }

  private enrichAnswer(answer: Record<string, unknown>): Record<string, unknown> {
    return {
      ...answer,
      kind: "quiz",
      hint_used: this.hintUsed,
      presentation_to_answer_ms: this.elapsedMs(),
    };
  }

  private async evaluateFreeText(answer: Record<string, unknown>): Promise<void> {
    const question = this.session?.current_question;
    if (
      this.hass === undefined ||
      this.session === undefined ||
      question === null ||
      question === undefined
    ) return;
    const enriched = this.enrichAnswer(answer);
    this.loading = true;
    this.errorMessage = "";
    try {
      this.feedback = await evaluateQuizAnswer(
        this.hass,
        this.session.id,
        question.question_id,
        enriched,
      );
      this.pendingAnswer = enriched;
    } catch (error) {
      await this.recover(error);
    } finally {
      this.loading = false;
    }
  }

  private async submitDirect(answer: Record<string, unknown>): Promise<void> {
    const question = this.session?.current_question;
    if (
      this.hass === undefined ||
      this.session === undefined ||
      question === null ||
      question === undefined
    ) return;
    const enriched = this.enrichAnswer(answer);
    const requestSession = this.session;
    this.retryRequest = {
      session: requestSession,
      questionId: question.question_id,
      answer: enriched,
    };
    this.loading = true;
    this.errorMessage = "";
    this.beginSubmissionWatch();
    try {
      const result = await submitQuizAnswer(
        this.hass,
        requestSession,
        question.question_id,
        enriched,
      );
      this.feedback = result.feedback;
      this.pendingAnswer = undefined;
      this.pendingSession = result.session;
      this.retryRequest = undefined;
    } catch (error) {
      await this.recover(error);
    } finally {
      this.loading = false;
      this.endSubmissionWatch();
    }
  }

  private async submitProvisional(): Promise<void> {
    const question = this.session?.current_question;
    if (
      this.hass === undefined ||
      this.session === undefined ||
      question === null ||
      question === undefined ||
      this.pendingAnswer === undefined
    ) return;
    const requestSession = this.session;
    const requestAnswer = this.pendingAnswer;
    this.retryRequest = {
      session: requestSession,
      questionId: question.question_id,
      answer: requestAnswer,
    };
    this.loading = true;
    this.errorMessage = "";
    this.beginSubmissionWatch();
    try {
      const result = await submitQuizAnswer(
        this.hass,
        requestSession,
        question.question_id,
        requestAnswer,
      );
      if (this.feedback?.result === "correct") {
        await this.advanceSession(result.session);
        return;
      }
      this.feedback = result.feedback;
      this.pendingSession = result.session;
    } catch (error) {
      await this.recover(error);
    } finally {
      this.loading = false;
      this.endSubmissionWatch();
    }
  }

  private async advanceSession(session: SessionState): Promise<void> {
    let next = session;
    if (
      this.hass !== undefined &&
      next.status === "active" &&
      next.current_question === null &&
      next.question_count > 0
    ) {
      next = await completeSession(this.hass, next);
    }
    this.applySession(next);
    await this.refreshAvailability();
  }

  private async startLearningAfterCalibration(): Promise<void> {
    if (
      this.hass === undefined ||
      this.profile === undefined ||
      this.session?.track_id === null ||
      this.session?.track_id === undefined
    ) return;
    this.loading = true;
    this.errorMessage = "";
    try {
      const session = await startCalibrationFollowup(
        this.hass,
        this.profile.profile_id,
        this.session.track_id,
        this.session.id,
      );
      this.dispatchEvent(new CustomEvent("locklearn-open-session", {
        detail: { session },
        bubbles: true,
        composed: true,
      }));
    } catch (error) {
      this.errorMessage = error instanceof Error ? error.message : String(error);
    } finally {
      this.loading = false;
    }
  }

  private async advanceCommitted(): Promise<void> {
    if (this.pendingSession === undefined) return;
    this.loading = true;
    this.errorMessage = "";
    try {
      await this.advanceSession(this.pendingSession);
    } catch (error) {
      await this.recover(error);
    } finally {
      this.loading = false;
    }
  }

  private async acceptReportedFreeText(): Promise<void> {
    const question = this.session?.current_question;
    if (
      this.hass === undefined ||
      this.profile === undefined ||
      this.session === undefined ||
      this.session.track_id === null ||
      question === null ||
      question === undefined ||
      this.feedback === undefined ||
      this.pendingAnswer === undefined ||
      !canReportFreeText(this.feedback)
    ) return;
    this.loading = true;
    this.errorMessage = "";
    try {
      const receipt = await reportFreeTextShouldBeAccepted(
        this.hass,
        this.profile.profile_id,
        this.session.track_id,
        question,
        this.feedback,
      );
      if (receipt.srs_penalized) {
        throw new Error("unrecognized free-text report unexpectedly penalized SRS");
      }
      const answer = {
        ...this.pendingAnswer,
        should_be_accepted: true,
      };
      const result = await submitQuizAnswer(
        this.hass,
        this.session,
        question.question_id,
        answer,
      );
      await this.advanceSession(result.session);
      this.notice = this.t("quiz.reportAccepted");
    } catch (error) {
      await this.recover(error);
    } finally {
      this.loading = false;
    }
  }

  private async reportCurrentQuestion(): Promise<void> {
    const question = this.session?.current_question;
    if (
      this.hass === undefined ||
      this.profile === undefined ||
      this.session === undefined ||
      this.session.track_id === null ||
      question === null ||
      question === undefined
    ) return;
    this.loading = true;
    this.errorMessage = "";
    try {
      await reportQuestion(
        this.hass,
        this.profile.profile_id,
        this.session.track_id,
        question,
      );
      this.notice = this.t("quiz.reported");
    } catch (error) {
      this.errorMessage = error instanceof Error ? error.message : String(error);
    } finally {
      this.loading = false;
    }
  }

  private showHint(): void {
    this.hintUsed = true;
  }

  private blockerFilter(code: string): ConcernedCardsFilter {
    if (code === "known_already_verification") return "known_pending";
    if (code === "suspended") return "suspended";
    if (code === "buried") return "buried";
    if (code === "prerequisite") return "prerequisite_support";
    return "current_waiting_context";
  }

  private openConcerned(filter: ConcernedCardsFilter = "current_waiting_context"): void {
    this.concernedFilter = filter;
  }

  private closeConcerned(): void {
    this.concernedFilter = undefined;
  }

  private renderReminderButton() {
    if (this.availability?.available_now !== 0 || this.availability.next_available_at_utc === null) return nothing;
    if (!this.hasNotificationTarget) {
      return html`<button @click=${() => navigateToRoute("settings")}>${this.t("quiz.configureNotifications")}</button>`;
    }
    return this.reminder?.active
      ? html`<button @click=${() => void this.cancelReminder()} ?disabled=${this.loading}>${this.t("quiz.cancelReminder")}</button>`
      : html`<button @click=${() => void this.armReminder()} ?disabled=${this.loading}>${this.t("quiz.remindMe")}</button>`;
  }

  protected render() {
    if (this.profile === undefined) return nothing;
    if (!canQuizProfile(this.profile)) {
      return html`<section class="quiz-card"><p>${this.t("quiz.readOnly")}</p></section>`;
    }
    const tracks = this.tracks();
    if (tracks.length === 0) {
      return html`<section class="quiz-card"><p>${this.t("quiz.noTracks")}</p></section>`;
    }
    const selected = this.selectedTrack();
    const resumable = isResumableQuizSession(selected?.last_session);
    const calibrationToResume = resumable && selected?.last_session?.session_type === "calibration";

    return html`
      <section class="quiz-shell">
        <div class="toolbar">
          <div class="toolbar-fields">
            <label>
              <span>${this.t("quiz.track")}</span>
              <select .value=${this.trackId} @change=${this.setTrack} ?disabled=${this.loading}>
                ${tracks.map(
                  (track) => html`
                    <option value=${track.track_id} ?selected=${track.track_id === this.trackId}>
                      ${track.name} · ${track.source_language} → ${track.target_language}
                    </option>
                  `,
                )}
              </select>
            </label>
            <label>
              <span>${this.t("quiz.format")}</span>
              <select .value=${this.format} @change=${this.setFormat} ?disabled=${this.loading}>
                <option value="mixed">${this.t("quiz.formatMixed")}</option>
                <option value="mcq">${this.t("quiz.formatMcq")}</option>
                <option value="free_text">${this.t("quiz.formatFreeText")}</option>
                <option value="cloze_mcq">${this.t("quiz.formatCloze")}</option>
              </select>
            </label>
          </div>
          <div class="actions">
            ${this.session === undefined && resumable
              ? html`<button class="primary" @click=${this.resume} ?disabled=${this.loading}>
                  ${this.t(calibrationToResume ? "quiz.resumeCalibration" : "quiz.resume")}
                </button>`
              : this.session === undefined ? html`<button class="primary" @click=${() => void this.start()} ?disabled=${this.loading}>
                  ${this.t("quiz.start")}
                </button>` : nothing}
          </div>
          ${this.session === undefined ? html`<p class="muted">
            ${resumable
              ? this.t(calibrationToResume ? "quiz.resumeCalibrationHelp" : "quiz.resumeHelp")
              : this.t("quiz.startHelp")}
          </p>` : nothing}
        </div>
        ${this.session === undefined && this.availability !== undefined ? html`
          <div class="notice availability-card" role="status">
            <strong>${this.t("quiz.howItWorks")}</strong>
            ${this.availability.available_now > 0
              ? html`<div>${this.availability.available_now} ${this.t("quiz.cardsReady")}</div>`
              : this.availability.introduced_cards === 0
                ? html`<div>${this.t("quiz.learnFirst")}</div>`
                : html`
                    <div>${this.t("quiz.emptyExplain")}</div>
                    <dl>
                      <dt>${this.t("quiz.startedCards")}</dt><dd>${this.availability.introduced_cards}</dd>
                      <dt>${this.t("quiz.readyCards")}</dt><dd>${this.availability.available_now}</dd>
                    </dl>
                    ${this.availability.next_available_at_utc === null
                      ? html`<div class="muted">${this.t("quiz.noExactTime")}</div>`
                      : html`
                          <div>
                            <strong>${this.nextQuizAvailableLabel()}:</strong>
                            ${this.dueLabel(this.availability.next_available_at_utc)}
                          </div>
                        `}
                  `}
            <div class="muted">${this.t("quiz.whyDueOnly")}</div>
            <div class="availability-actions">
            ${this.availability.blockers.length > 0
              ? html`<button
                  @click=${() => this.openConcerned(
                    this.blockerFilter(this.availability?.blockers[0]?.code ?? ""),
                  )}
                  ?disabled=${this.loading}
                >${this.t("quiz.viewCards")}</button>`
              : nothing}
            ${this.readyAlternative === undefined
              ? nothing
              : html`<button @click=${() => void this.openReadyAlternative()} ?disabled=${this.loading}>
                  ${this.t("quiz.readyAlternative")
                    .replace("{track}", this.readyAlternative.trackName)
                    .replace("{mode}", this.readyAlternative.mode === "learn"
                      ? this.t("learn.title")
                      : this.t("quiz.title"))}
                </button>`}
            ${this.renderReminderButton()}
            </div>
          </div>
        ` : nothing}
        ${this.submissionSlow
          ? html`<div class="notice" role="status" aria-live="polite">
              <strong>${this.t("quiz.answerUnconfirmed")}</strong>
              <button @click=${() => void this.verifySubmission()}>${this.t("quiz.verify")}</button>
              ${this.retryRequest === undefined
                ? nothing
                : html`<button @click=${() => void this.retrySubmission()}>${this.t("quiz.retryAnswer")}</button>`}
            </div>`
          : nothing}
        ${this.errorMessage
          ? html`<div class="error" role="alert">
              <strong>${this.t("quiz.error")}</strong>
              <div>${this.errorMessage}</div>
            </div>`
          : nothing}
        ${this.notice
          ? html`<div class="notice" role="status" aria-live="polite">${this.notice}</div>`
          : nothing}
        ${this.renderSession()}
        ${this.concernedFilter === undefined
          ? nothing
          : html`<locklearn-concerned-cards
              .hass=${this.hass}
              .profileId=${this.profile.profile_id}
              .trackId=${this.trackId}
              .filter=${this.concernedFilter}
              .mode=${"quiz"}
              .language=${this.locale()}
              .timeZone=${this.profile.timezone}
              @locklearn-concerned-cards-close=${this.closeConcerned}
              @locklearn-concerned-cards-changed=${() => void this.refreshAvailability()}
            ></locklearn-concerned-cards>`}
      </section>
    `;
  }

  private renderSession() {
    if (this.session === undefined) return nothing;
    if (this.session.question_count === 0) {
      const introduced = this.availability?.introduced_cards ?? 0;
      const nextDue = this.availability?.next_available_at_utc ?? null;
      const readyNow = this.availability?.available_now ?? 0;
      if (readyNow > 0) {
        return html`
          <section class="quiz-card">
            <h2>${this.t("quiz.howItWorks")}</h2>
            <p>${this.t("quiz.readyFromEmpty").replace("{count}", String(readyNow))}</p>
            <button class="primary" @click=${() => void this.start()} ?disabled=${this.loading}>
              ${this.t("quiz.start")}
            </button>
          </section>
        `;
      }
      return html`
        <section class="quiz-card">
          <h2>${this.t("quiz.notReadyTitle")}</h2>
          <p>
            ${introduced === 0
              ? this.t("quiz.learnFirst")
              : this.t("quiz.emptyExplain")}
          </p>
          <dl>
            <dt>${this.t("quiz.startedCards")}</dt><dd>${introduced}</dd>
            <dt>${this.t("quiz.readyCards")}</dt><dd>${readyNow}</dd>
          </dl>
          ${nextDue === null
            ? html`<p class="muted">${this.t("quiz.noExactTime")}</p>`
            : html`
                <p><strong>${this.nextQuizAvailableLabel()}:</strong> ${this.dueLabel(nextDue)}</p>
              `}
          <p class="muted">${this.t("quiz.whyDueOnly")}</p>
          ${(this.availability?.blockers.length ?? 0) > 0
            ? html`<button
                @click=${() => this.openConcerned(
                  this.blockerFilter(this.availability?.blockers[0]?.code ?? ""),
                )}
                ?disabled=${this.loading}
              >${this.t("quiz.viewCards")}</button>`
            : nothing}
          ${this.readyAlternative === undefined
            ? nothing
            : html`<button @click=${() => void this.openReadyAlternative()} ?disabled=${this.loading}>
                ${this.t("quiz.readyAlternative")
                  .replace("{track}", this.readyAlternative.trackName)
                  .replace("{mode}", this.readyAlternative.mode === "learn"
                    ? this.t("learn.title")
                    : this.t("quiz.title"))}
              </button>`}
          ${this.renderReminderButton()}
        </section>
      `;
    }
    if (this.session.current_question === null || this.session.status === "completed") {
      const calibration = this.session.type === "calibration";
      const summary = this.session.calibration_summary;
      return html`
        <section class="quiz-card">
          <h2>${calibration ? this.t("quiz.calibrationCompleted") : this.t("quiz.completed")}</h2>
          <p>${calibration ? this.t("quiz.calibrationCompletedBody") : this.t("quiz.completedBody")}</p>
          ${calibration && summary !== undefined
            ? html`<dl>
                <dt>${this.t("quiz.calibrationKnown")}</dt><dd>${summary.known}</dd>
                <dt>${this.t("quiz.calibrationNeedsLearning")}</dt><dd>${summary.needs_learning}</dd>
              </dl>`
            : nothing}
          <div class="actions">
            ${calibration && (summary?.needs_learning ?? 0) > 0
              ? html`<button class="primary" @click=${() => void this.startLearningAfterCalibration()} ?disabled=${this.loading}>
                  ${this.t("quiz.learnRemaining")}
                </button>`
              : nothing}
            ${calibration && (this.availability?.available_now ?? 0) > 0
              ? html`<button @click=${() => void this.start()} ?disabled=${this.loading}>
                  ${this.t("quiz.start")}
                </button>`
              : !calibration
                ? html`<button class="primary" @click=${() => void this.start()} ?disabled=${this.loading}>
                    ${this.t("quiz.newSession")}
                  </button>`
                : nothing}
          </div>
        </section>
      `;
    }
    const payload = quizPayload(this.session.current_question);
    if (payload === undefined) {
      return html`<section class="quiz-card"><p>${this.t("quiz.invalidQuestion")}</p></section>`;
    }
    return this.renderQuestion(this.session.current_question, payload);
  }

  private renderQuestion(question: SessionQuestion, payload: QuizQuestionPayload) {
    return html`
      <article class="quiz-card">
        <div class="progress">
          <span>${this.t("quiz.progress")}</span>
          <span>${question.position + 1} / ${this.session?.question_count ?? 0}</span>
        </div>
        <div class="format-label">${this.formatLabel(payload.format)}</div>
        ${payload.context_hint
          ? html`<div class="context">
              <strong>${this.t("quiz.context")}</strong>
              <div>${payload.context_hint}</div>
            </div>`
          : nothing}
        <div class="prompt">${payload.prompt_text}</div>
        ${this.hintUsed
          ? html`<div class="hint" role="status">
              <strong>${this.t("quiz.hintUsed")}</strong>
              ${payload.hint_blocks.map((block) => this.renderBlock(block))}
            </div>`
          : nothing}
        ${this.feedback === undefined
          ? this.renderInput(payload)
          : this.renderFeedback(question, this.feedback)}
        <div class="actions">
          ${this.feedback === undefined && payload.hint_blocks.length > 0
            ? html`<button @click=${this.showHint} ?disabled=${this.loading || this.hintUsed}>
                ${this.t("quiz.hint")}
              </button>`
            : nothing}
          <button @click=${() => void this.reportCurrentQuestion()} ?disabled=${this.loading}>
            ${this.t("quiz.report")}
          </button>
        </div>
      </article>
    `;
  }

  private renderInput(payload: QuizQuestionPayload) {
    if (isChoiceQuiz(payload)) {
      return html`
        <div class="options" aria-label=${this.t("quiz.answers")}>
          ${payload.options.map(
            (option, index) => html`
              <button
                class="option"
                @click=${() =>
                  void this.submitDirect({
                    selected_answer_id: option.answer_id,
                  })}
                ?disabled=${this.loading}
              >
                ${index + 1}. ${option.text}
              </button>
            `,
          )}
          <button
            @click=${() => void this.submitDirect({ selected_answer_id: null })}
            ?disabled=${this.loading}
          >
            ${this.t("quiz.idk")}
          </button>
        </div>
      `;
    }
    return html`
      <form
        class="free-text-form"
        @submit=${(event: SubmitEvent) => {
          event.preventDefault();
          if (this.freeText.trim() !== "") {
            void this.evaluateFreeText({ submitted_text: this.freeText });
          }
        }}
      >
        <label>
          <span>${this.t("quiz.yourAnswer")}</span>
          <input
            autocomplete="off"
            autocapitalize="none"
            autocorrect="off"
            spellcheck="false"
            .value=${this.freeText}
            @input=${(event: Event) => {
              const target = event.currentTarget;
              if (target instanceof HTMLInputElement) this.freeText = target.value;
            }}
            ?disabled=${this.loading}
          />
        </label>
        <div class="actions">
          <button
            class="primary"
            type="submit"
            ?disabled=${this.loading || this.freeText.trim() === ""}
          >
            ${this.t("quiz.check")}
          </button>
          <button
            type="button"
            @click=${() => void this.submitDirect({ action: "idk" })}
            ?disabled=${this.loading}
          >
            ${this.t("quiz.idk")}
          </button>
        </div>
      </form>
    `;
  }

  private renderFeedback(question: SessionQuestion, feedback: QuizFeedback) {
    return html`
      <div class="feedback" role="status" aria-live="polite">
        <p class="feedback-title">${this.feedbackLabel(feedback.result)}</p>
        ${feedback.selected_answer
          ? html`<p class="feedback-detail">
              ${this.t("quiz.yourChoice")}: ${feedback.selected_answer}
            </p>`
          : nothing}
        ${feedback.reveal_correct_answer && feedback.correct_answer
          ? html`<p class="feedback-detail">
              ${this.t("quiz.correctAnswer")}: ${feedback.correct_answer}
            </p>`
          : nothing}
        ${feedback.contrastive_feedback
          ? html`<p class="feedback-detail">${this.t("quiz.contrastive")}</p>`
          : nothing}
        <div class="actions">
          ${this.pendingSession !== undefined
            ? html`<button
                class="primary"
                @click=${() => void this.advanceCommitted()}
                ?disabled=${this.loading}
              >
                ${this.t("quiz.continue")}
              </button>`
            : html`<button
                class="primary"
                @click=${() => void this.submitProvisional()}
                ?disabled=${this.loading}
              >
                ${feedback.result === "wrong"
                  ? this.t("quiz.showCorrection")
                  : this.t("quiz.continue")}
              </button>`}
          ${canReportFreeText(feedback)
            ? html`<button
                @click=${() => void this.acceptReportedFreeText()}
                ?disabled=${this.loading}
              >
                ${this.t("quiz.shouldAccept")}
              </button>`
            : nothing}
        </div>
      </div>
    `;
  }

  private formatLabel(format: QuizQuestionPayload["format"]): string {
    if (format === "mcq") return this.t("quiz.formatMcq");
    if (format === "cloze_mcq") return this.t("quiz.formatCloze");
    return this.t("quiz.formatFreeText");
  }

  private feedbackLabel(result: QuizFeedback["result"]): string {
    if (result === "correct") return this.t("quiz.correct");
    if (result === "wrong") return this.t("quiz.wrong");
    if (result === "idk") return this.t("quiz.idkFeedback");
    return this.t("quiz.unrecognized");
  }

  private renderBlock(block: Parameters<typeof renderContentBlock>[0]) {
    return renderContentBlock(block);
  }
}

if (
  globalThis.customElements !== undefined &&
  customElements.get("locklearn-quiz-view") === undefined
) {
  customElements.define("locklearn-quiz-view", LockLearnQuizView);
}

declare global {
  interface HTMLElementTagNameMap {
    "locklearn-quiz-view": LockLearnQuizView;
  }
}
