import { LitElement, css, html, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import { keyed } from "lit/directives/keyed.js";

import "./concerned-cards";
import "./exercise-view";
import { readValidity, validityText } from "./lesson-model";
import "./lesson-section";
import { exercisePayload, type ExerciseCorrection } from "./exercise-model";

import { renderContentBlock } from "./content-renderer";
import { languageFallback, translate, type UiLanguage } from "./i18n";
import { ICONS } from "./icons";
import { pictureOf } from "./illustrations";
import { findReadyAlternative, type ReadyAlternative } from "./next-action";
import { preferredQuizFormat } from "./orientation-model";
import { navigateToRoute } from "./router";
import {
  canQuizProfile,
  canReportFreeText,
  isChoiceQuiz,
  isPracticeSession,
  isResumableQuizSession,
  optionOutcome,
  practiceCards,
  quizInstruction,
  quizPayload,
} from "./quiz-model";
import {
  armReadyReminder,
  cancelReadyReminder,
  completeSession,
  endSession,
  evaluateQuizAnswer,
  getReadyReminderStatus,
  getSession,
  getSessionAvailability,
  listNotificationTargets,
  reportFreeTextShouldBeAccepted,
  reportQuestion,
  startCalibrationFollowup,
  startLearnSession,
  startPracticeSession,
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
  type ReviewFocus,
  type SessionAvailability,
  type SessionQuestion,
  type SessionState,
  type VisibleProfile,
} from "./protocol";
import { ReadingAid, readingChoice } from "./reading-aid";
import {
  contentText,
  displayName,
  dueText,
  fillText,
  labelled,
  renderBlockers,
  renderChoices,
  renderCelebration,
  renderConfetti,
  renderPicture,
  renderSparks,
  renderCockpit,
  sessionProgress,
  trackLabel,
  sessionStyles,
  type Translate,
} from "./session-ui";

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
  @state() private focusChoice: ReviewFocus | "all" = "all";
  @state() private session?: SessionState;
  @state() private loading = false;
  @state() private errorMessage = "";
  @state() private notice = "";
  @state() private feedback?: QuizFeedback;
  /** Right answers in a row since this screen shows the session. */
  private streak = 0;
  private countedQuestion?: string;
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

  private readonly reading = new ReadingAid(this, () => ({
    hass: this.hass,
    profileId: this.profile?.profile_id,
    trackId: this.session?.track_id ?? this.trackId,
    version: `${readingChoice(this.profile?.settings)}|${this.session?.id ?? ""}`,
  }));

  private announced = false;
  private questionStartedAt = nowMs();
  private questionId: string | null = null;
  private formatSource = "";
  private endedSessionId?: string;
  private nextDueTimer?: ReturnType<typeof globalThis.setTimeout>;
  private submissionTimer?: ReturnType<typeof globalThis.setTimeout>;
  private readonly refreshOnReturn = () => {
    if (document.visibilityState === "visible") void this.refreshAvailability();
  };

  static styles = [
    sessionStyles,
    css`
      .ask {
        color: var(--ll-muted);
        font-size: var(--ll-text-lead);
      }

      .verdict {
        display: grid;
        gap: var(--ll-space-3);
        padding-top: var(--ll-space-4);
        border-top: 1px solid var(--ll-line);
      }

      .verdict h3 {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--ll-space-3);
        font: 700 var(--ll-text-title) / 1.25 var(--ll-font-display);
      }

      .verdict .ok {
        color: var(--ll-ok);
      }

      .verdict .ko {
        color: var(--ll-ko);
      }
    `,
  ];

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
    if (changed.has("feedback")) this.countAnswer();
    if (!changed.has("profile")) return;
    // Refreshing the same Profile must not undo a choice made on this screen.
    const preferred = preferredQuizFormat(this.profile);
    const source = `${this.profile?.profile_id ?? ""}:${preferred}`;
    if (source === this.formatSource) return;
    this.formatSource = source;
    this.format = preferred;
  }

  /** The panel hides its menu while a session is on screen. */
  private announce(): void {
    const running = this.isRunning();
    if (running === this.announced) return;
    this.announced = running;
    this.dispatchEvent(
      new CustomEvent("locklearn-session-active", {
        detail: { active: running },
        bubbles: true,
        composed: true,
      }),
    );
    // Finished here: the figures and "unfinished session" of the panel are out of date.
    if (!running && this.session !== undefined) {
      this.dispatchEvent(
        new CustomEvent("locklearn-session-left", { bubbles: true, composed: true }),
      );
    }
  }

  protected updated(changed: Map<PropertyKey, unknown>): void {
    this.announce();
    if (changed.has("profile") || changed.has("dashboard")) {
      const available = this.tracks();
      if (!available.some((track) => track.track_id === this.trackId)) {
        this.trackId = available[0]?.track_id ?? "";
        // The end of a session of another Track has no place here.
        if (!this.isRunning()) {
          this.session = undefined;
          this.resetQuestionUi();
        }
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
      if (this.externalSession.type === "calibration") {
        this.notice = this.t("quiz.calibrationStarted");
      }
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

  private readonly t: Translate = (key, values) => fillText(translate(this.locale(), key), values);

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
    this.focusChoice = "all";
    this.session = undefined;
    this.errorMessage = "";
    this.resetQuestionUi();
    void this.refreshAvailability();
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

  /** One answer counts once, even when it is checked again or confirmed later. */
  private countAnswer(): void {
    const question = this.session?.current_question?.question_id;
    if (this.feedback === undefined || question === undefined || question === this.countedQuestion) {
      return;
    }
    if (this.feedback.result === "unrecognized") return;
    this.countedQuestion = question;
    this.streak = this.feedback.result === "correct" ? this.streak + 1 : 0;
  }

  private applySession(session: SessionState): void {
    if (session.id !== this.session?.id) this.streak = 0;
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
      if (
        this.focusChoice !== "all" &&
        (this.availability.focus_counts?.[this.focusChoice] ?? 0) === 0
      ) {
        this.focusChoice = "all";
      }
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
    return dueText(value, this.locale(), this.t("quiz.inAbout"), this.profile?.timezone);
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
          this.focusChoice === "all" ? undefined : this.focusChoice,
        ),
      );
      await this.refreshAvailability();
      if (this.session?.question_count === 0 && (this.availability?.available_now ?? 0) > 0) {
        this.notice = this.t("quiz.nothingFits");
      }
    } catch (error) {
      this.errorMessage = error instanceof Error ? error.message : String(error);
    } finally {
      this.loading = false;
    }
  }

  /** The same cards once more, in another order and with other values. */
  private async practiseAgain(session: SessionState): Promise<void> {
    if (this.hass === undefined || this.profile === undefined || this.loading) return;
    this.loading = true;
    this.errorMessage = "";
    try {
      this.applySession(
        await startPracticeSession(
          this.hass,
          this.profile.profile_id,
          session.track_id ?? this.trackId,
          practiceCards(session),
        ),
      );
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

  /** Ends the unfinished session for good; the answers already given are kept. */
  private async stop(): Promise<void> {
    const last = this.selectedTrack()?.last_session;
    if (this.hass === undefined || !isResumableQuizSession(last)) return;
    this.loading = true;
    this.errorMessage = "";
    try {
      await endSession(this.hass, last.session_id);
      this.endedSessionId = last.session_id;
      this.notice = this.t("session.stopped");
      this.dispatchEvent(
        new CustomEvent("locklearn-session-left", { bubbles: true, composed: true }),
      );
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

  private renderReminderButton() {
    if (this.availability?.available_now !== 0 || this.availability.next_available_at_utc === null) return nothing;
    if (!this.hasNotificationTarget) {
      return html`<ll-button variant="quiet" @click=${() => navigateToRoute("settings")}
        >${this.t("quiz.configureNotifications")}</ll-button
      >`;
    }
    return this.reminder?.active
      ? html`<ll-button
          variant="quiet"
          @click=${() => void this.cancelReminder()}
          ?disabled=${this.loading}
          >${this.t("quiz.cancelReminder")}</ll-button
        >`
      : html`<ll-button
          variant="quiet"
          @click=${() => void this.armReminder()}
          ?disabled=${this.loading}
          >${this.t("quiz.remindMe")}</ll-button
        >`;
  }

  /** True while a question is on screen: the setup and the menu step aside. */
  private isRunning(): boolean {
    return (
      this.session !== undefined &&
      this.session.current_question !== null &&
      this.session.status !== "completed"
    );
  }

  private leave(): void {
    this.session = undefined;
    this.errorMessage = "";
    this.resetQuestionUi();
    this.dispatchEvent(new CustomEvent("locklearn-session-left", { bubbles: true, composed: true }));
  }

  protected render() {
    if (this.profile === undefined) return nothing;
    if (!canQuizProfile(this.profile)) {
      return html`<ll-card><p>${this.t("quiz.readOnly")}</p></ll-card>`;
    }
    if (this.tracks().length === 0) {
      return html`<ll-card><p>${this.t("quiz.noTracks")}</p></ll-card>`;
    }
    return html`
      <section class="stack">
        ${this.session === undefined || this.session.question_count === 0
          ? this.renderSetup()
          : nothing}
        ${this.submissionSlow
          ? html`<div class="notice" role="status" aria-live="polite">
              <strong>${this.t("quiz.answerUnconfirmed")}</strong>
              <div class="actions">
                <ll-button @click=${() => void this.verifySubmission()}
                  >${this.t("quiz.verify")}</ll-button
                >
                ${this.retryRequest === undefined
                  ? nothing
                  : html`<ll-button @click=${() => void this.retrySubmission()}
                      >${this.t("quiz.retryAnswer")}</ll-button
                    >`}
              </div>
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

  private renderSetup() {
    const availability = this.availability;
    const last = this.selectedTrack()?.last_session;
    const resumable =
      this.session === undefined &&
      isResumableQuizSession(last) &&
      last.session_id !== this.endedSessionId;
    const calibration = resumable && last?.session_type === "calibration";
    const ready = availability?.available_now ?? 0;
    // Without a card to ask, choices and a start button would lead nowhere.
    const startable = !resumable && (availability === undefined || ready > 0);
    const started = availability?.introduced_cards ?? 0;
    const heading = resumable
      ? this.t(calibration ? "quiz.resumeCalibrationTitle" : "quiz.resumeTitle")
      : ready > 0
        ? this.t(ready === 1 ? "home.reviewOne" : "home.review", { n: ready })
        : availability === undefined
          ? this.t("quiz.title")
          : this.t("quiz.notReadyTitle");
    return html`
      <h1>${this.t("quiz.title")}</h1>
      <ll-card lit>
        <div class="setup">
          ${this.tracks().length < 2 ? nothing : html`<label class="field">
            <span>${this.t("quiz.track")}</span>
            <select .value=${this.trackId} @change=${this.setTrack} ?disabled=${this.loading}>
              ${this.tracks().map(
                (track) => html`
                  <option value=${track.track_id} ?selected=${track.track_id === this.trackId}>
                    ${trackLabel(track, this.locale())}
                  </option>
                `,
              )}
            </select>
          </label>`}
          <h2>${heading}</h2>
          ${resumable || ready > 0 || availability === undefined
            ? nothing
            : started === 0
              ? html`<p>${this.t("quiz.learnFirst")}</p>`
              : availability.next_available_at_utc === null
                ? nothing
                : html`<p class="muted">
                    ${labelled(this.t("quiz.nextCard"), this.locale())}
                    <strong>${this.dueLabel(availability.next_available_at_utc)}</strong>
                  </p>`}
          ${startable ? this.renderFocusChoice() : nothing}
          ${!startable
            ? nothing
            : renderChoices<QuizFormat>({
                name: "quiz-format",
                legend: this.t("quiz.format"),
                choices: [
                  { value: "mixed", label: this.t("quiz.formatMixed") },
                  { value: "mcq", label: this.t("quiz.formatMcq") },
                  { value: "free_text", label: this.t("quiz.formatFreeText") },
                  { value: "cloze_mcq", label: this.t("quiz.formatCloze") },
                ],
                value: this.format,
                onChange: (value) => (this.format = value),
                disabled: this.loading,
              })}
          ${startable && this.format === "free_text"
            ? html`<p class="muted">${this.t("quiz.formatFreeTextHelp")}</p>`
            : nothing}
          <div class="actions">
            ${resumable
              ? html`<ll-button variant="primary" @click=${this.resume} ?disabled=${this.loading}
                  >${this.t(calibration ? "quiz.resumeCalibration" : "quiz.resume")}</ll-button
                >
                <ll-button @click=${() => void this.stop()} ?disabled=${this.loading}
                  >${this.t(calibration ? "quiz.stopCalibration" : "quiz.stop")}</ll-button
                >`
              : startable
                ? html`<ll-button
                    variant="primary"
                    @click=${() => void this.start()}
                    ?disabled=${this.loading}
                    >${this.t("quiz.start")}</ll-button
                  >`
                : nothing}
            ${resumable || this.readyAlternative === undefined
              ? nothing
              : html`<ll-button
                  variant=${startable ? "secondary" : "primary"}
                  @click=${() => void this.openReadyAlternative()}
                  ?disabled=${this.loading}
                  >${this.t(
                    this.readyAlternative.mode === "learn"
                      ? "session.learnOther"
                      : "session.quizOther",
                    { track: this.readyAlternative.trackName },
                  )}</ll-button
                >`}
            ${resumable ? nothing : this.renderReminderButton()}
          </div>
          ${resumable ? html`<p class="muted">${this.t("session.stopHelp")}</p>` : nothing}
          <details>
            <summary>${this.t("learn.details")}</summary>
            <div class="details-body">
              <p class="muted">
                ${this.t(
                  resumable
                    ? calibration
                      ? "quiz.resumeCalibrationHelp"
                      : "quiz.resumeHelp"
                    : "quiz.startHelp",
                )}
              </p>
              ${availability === undefined
                ? nothing
                : html`<dl>
                      <dt>${this.t("quiz.startedCards")}</dt>
                      <dd>${started}</dd>
                      <dt>${this.t("quiz.readyCards")}</dt>
                      <dd>${ready}</dd>
                    </dl>
                    ${ready === 0 && started > 0 && availability.next_available_at_utc === null
                      ? html`<p class="muted">${this.t("quiz.noExactTime")}</p>`
                      : nothing}
                    ${renderBlockers({
                      t: this.t,
                      blockers: availability.blockers,
                      due: (value) => this.dueLabel(value),
                      onView: (filter) => this.openConcerned(filter),
                      disabled: this.loading,
                    })}`}
            </div>
          </details>
        </div>
      </ll-card>
    `;
  }

  /** Targeted review: only filters that have something to show can be chosen. */
  private renderFocusChoice() {
    const counts = this.availability?.focus_counts;
    if (counts === undefined || (this.availability?.available_now ?? 0) === 0) return nothing;
    return renderChoices<ReviewFocus | "all">({
      name: "quiz-focus",
      legend: this.t("quiz.focus"),
      choices: [
        { value: "all", label: this.t("quiz.focusAll") },
        ...(["difficult", "to_work_on", "acquired"] as const).map((focus) => ({
          value: focus,
          label: `${this.t(`quiz.focus.${focus}`)} (${counts[focus]})`,
          disabled: counts[focus] === 0,
        })),
      ],
      value: this.focusChoice,
      onChange: (value) => (this.focusChoice = value),
      disabled: this.loading,
    });
  }

  private openConcerned(filter: ConcernedCardsFilter): void {
    this.concernedFilter = filter;
  }

  private closeConcerned(): void {
    this.concernedFilter = undefined;
  }

  private renderSession() {
    // A session without questions says nothing more than the setup screen.
    if (this.session === undefined || this.session.question_count === 0) return nothing;
    if (this.session.current_question === null || this.session.status === "completed") {
      return this.renderCompleted(this.session);
    }
    const question = this.session.current_question;
    const payload = quizPayload(question);
    return html`
      ${renderCockpit({
        // An answered question counts at once, before "Continue".
        progress: sessionProgress(this.pendingSession ?? this.session),
        progressLabel: this.t("quiz.progress"),
        leaveLabel: this.t("session.leave"),
        onLeave: () => this.leave(),
        disabled: this.loading,
      })}
      ${isPracticeSession(this.session)
        ? html`<p class="muted">${this.t("quiz.practiceNote")}</p>`
        : nothing}
      ${exercisePayload(question) !== undefined
        ? keyed(question.question_id, this.renderExercise(question))
        : payload === undefined
        ? html`<ll-card><p>${this.t("quiz.invalidQuestion")}</p></ll-card>`
        : keyed(question.question_id, this.renderQuestion(payload))}
    `;
  }

  private renderCompleted(session: SessionState) {
    const calibration = session.type === "calibration";
    const practice = isPracticeSession(session);
    const summary = session.calibration_summary;
    const perfect = !calibration && session.question_count >= 3 && this.streak >= session.question_count;
    return html`
      ${perfect ? renderConfetti() : nothing}
      <ll-card class="enter">
        <section class="setup">
          ${renderCelebration()}
          <h2>${this.t(
            calibration
              ? "quiz.calibrationCompleted"
              : perfect
                ? "quiz.perfect"
                : "quiz.completed",
          )}</h2>
          <p>${this.t(
            calibration
              ? "quiz.calibrationCompletedBody"
              : practice
                ? "quiz.practiceCompletedBody"
                : "quiz.completedBody",
          )}</p>
          ${calibration && summary !== undefined
            ? html`<dl>
                <dt>${this.t("quiz.calibrationKnown")}</dt>
                <dd>${summary.known}</dd>
                <dt>${this.t("quiz.calibrationNeedsLearning")}</dt>
                <dd>${summary.needs_learning}</dd>
              </dl>`
            : nothing}
          <div class="actions">
            ${calibration && (summary?.needs_learning ?? 0) > 0
              ? html`<ll-button
                  variant="primary"
                  @click=${() => void this.startLearningAfterCalibration()}
                  ?disabled=${this.loading}
                  >${this.t("quiz.learnRemaining")}</ll-button
                >`
              : nothing}
            ${practice
              ? html`<ll-button
                    variant="primary"
                    @click=${() => void this.practiseAgain(session)}
                    ?disabled=${this.loading}
                    >${this.t("quiz.practiseAgain")}</ll-button
                  >
                  ${this.selectedTrack()?.has_lessons === true
                    ? html`<ll-button @click=${() => navigateToRoute("lessons")}
                        >${this.t("quiz.backToLessons")}</ll-button
                      >`
                    : nothing}`
              : calibration
              ? (this.availability?.available_now ?? 0) > 0
                ? html`<ll-button @click=${() => void this.start()} ?disabled=${this.loading}
                    >${this.t("quiz.start")}</ll-button
                  >`
                : nothing
              : (this.availability?.available_now ?? 0) > 0
                ? html`<ll-button
                    variant="primary"
                    @click=${() => void this.start()}
                    ?disabled=${this.loading}
                    >${this.t("quiz.newSession")}</ll-button
                  >`
                : html`<ll-button variant="primary" @click=${() => navigateToRoute("home")}
                    >${this.t("session.home")}</ll-button
                  >`}
          </div>
        </section>
      </ll-card>
    `;
  }

  private renderExercise(question: SessionQuestion) {
    return html`<ll-card lit class="enter">
      <locklearn-exercise
        .hass=${this.hass}
        .session=${this.session}
        .question=${question}
        .language=${this.locale()}
        .streak=${this.streak}
        @ll-exercise-session=${(event: CustomEvent<{ session: SessionState }>) =>
          this.applySession(event.detail.session)}
        @ll-exercise-graded=${(
          event: CustomEvent<{ session: SessionState; correction: ExerciseCorrection }>,
        ) => {
          const right = event.detail.correction.grading.result === "correct";
          this.streak = right ? this.streak + 1 : 0;
          this.pendingSession = event.detail.session;
        }}
        @ll-exercise-done=${() => void this.advanceCommitted()}
      >
        <div class="actions">
          <ll-button
            variant="quiet"
            @click=${() => void this.reportCurrentQuestion()}
            ?disabled=${this.loading}
            >${this.t("quiz.report")}</ll-button
          >
        </div>
      </locklearn-exercise>
    </ll-card>`;
  }

  private renderQuestion(payload: QuizQuestionPayload) {
    const feedback = this.feedback;
    const { key, script, language } = quizInstruction(payload);
    const locale = this.locale();
    const validity = readValidity(this.session?.current_question?.payload.validity);
    const period = validityText(validity, locale, this.t);
    return html`
      <ll-card lit class="enter">
        <article class="question">
          <h2 class="ask">
            ${this.t(key, {
              script: displayName("script", script, locale),
              language: displayName("language", language, locale),
            })}
          </h2>
          ${payload.context_hint
            ? html`<p class="muted">
                ${labelled(this.t("quiz.context"), this.locale())}
                ${contentText(payload.context_hint, payload.context_language)}
              </p>`
            : nothing}
          ${period === "" ? nothing : html`<p class="muted">${period}</p>`}
          <div class="prompt">${this.reading.text(payload.prompt_text, payload.prompt_language, payload.answer_language)}</div>
          ${this.hintUsed
            ? html`<div class="notice" role="status">
                ${payload.hint_blocks.map((block) => renderContentBlock(block))}
                <p class="muted">${this.t("quiz.hintUsed")}</p>
              </div>`
            : nothing}
          ${isChoiceQuiz(payload)
            ? feedback === undefined
              ? this.renderAnswerChoices(payload)
              : this.renderAnsweredOptions(payload, feedback)
            : feedback === undefined
              ? this.renderTextInput(payload)
              : nothing}
          ${feedback === undefined ? nothing : this.renderFeedback(payload, feedback)}
          <div class="actions">
            ${feedback === undefined && payload.hint_blocks.length > 0 && !this.hintUsed
              ? html`<ll-button variant="quiet" @click=${this.showHint} ?disabled=${this.loading}
                  >${this.t("quiz.hint")}</ll-button
                >`
              : nothing}
            <ll-button
              variant="quiet"
              @click=${() => void this.reportCurrentQuestion()}
              ?disabled=${this.loading}
              >${this.t("quiz.report")}</ll-button
            >
          </div>
        </article>
      </ll-card>
    `;
  }

  private renderAnswerChoices(payload: QuizQuestionPayload) {
    return html`
      <div class="options" role="group" aria-label=${this.t("quiz.answers")}>
        ${payload.options.map(
          (option, index) => html`
            <button
              class="option"
              @click=${() => void this.submitDirect({ selected_answer_id: option.answer_id })}
              ?disabled=${this.loading}
            >
              <span>${index + 1}. ${this.reading.text(option.text, option.language, payload.prompt_language)}</span>
            </button>
          `,
        )}
        <ll-button
          @click=${() => void this.submitDirect({ selected_answer_id: null })}
          ?disabled=${this.loading}
          >${this.t("quiz.idk")}</ll-button
        >
      </div>
    `;
  }

  /** Colour, icon and words say the same thing, so colour is never alone. */
  private renderAnsweredOptions(payload: QuizQuestionPayload, feedback: QuizFeedback) {
    return html`<ul class="options" aria-label=${this.t("quiz.answers")}>
      ${payload.options.map((option) => {
        const outcome = optionOutcome(option, feedback);
        return html`<li class="option ${outcome}">
          ${outcome === "good" ? ICONS.check : outcome === "bad" ? ICONS.close : nothing}
          <span>${this.reading.text(option.text, option.language, payload.prompt_language)}</span>
          ${outcome === "rest"
            ? nothing
            : html`<small
                >${this.t(outcome === "good" ? "quiz.correctAnswer" : "quiz.yourChoice")}</small
              >`}
        </li>`;
      })}
    </ul>`;
  }

  private renderTextInput(payload: QuizQuestionPayload) {
    return html`
      <form
        class="setup"
        @submit=${(event: SubmitEvent) => {
          event.preventDefault();
          this.checkText();
        }}
      >
        <label class="field">
          <span>${this.t("quiz.yourAnswer")}</span>
          <input
            class="content-block"
            lang=${payload.answer_language || nothing}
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
          <ll-button
            variant="primary"
            @click=${this.checkText}
            ?disabled=${this.loading || this.freeText.trim() === ""}
            >${this.t("quiz.check")}</ll-button
          >
          <ll-button
            @click=${() => void this.submitDirect({ action: "idk" })}
            ?disabled=${this.loading}
            >${this.t("quiz.idk")}</ll-button
          >
        </div>
      </form>
    `;
  }

  /** Enter in the field submits the form; the button calls the same check. */
  private checkText(): void {
    if (this.loading || this.freeText.trim() === "") return;
    void this.evaluateFreeText({ submitted_text: this.freeText });
  }

  private renderFeedback(payload: QuizQuestionPayload, feedback: QuizFeedback) {
    const typed = isChoiceQuiz(payload)
      ? undefined
      : (feedback.selected_answer ?? feedback.submitted_text);
    const tone = feedback.result === "correct" ? "ok" : feedback.result === "wrong" ? "ko" : "";
    return html`
      <div class="verdict" role="status" aria-live="polite">
        <h3 class=${tone}>
          ${feedback.result === "correct"
            ? html`<span class="success" aria-hidden="true">${ICONS.check}${renderSparks()}</span>`
            : nothing}
          ${this.feedbackLabel(feedback.result)}
          ${this.streak >= 3
            ? html`<span class="streak">${this.t("play.streak", { n: this.streak })}</span>`
            : nothing}
        </h3>
        ${renderPicture(
          pictureOf(
            { text: payload.prompt_text, language: payload.prompt_language },
            { text: feedback.correct_answer, language: payload.answer_language },
            {
              text: feedback.result === "correct" ? feedback.selected_answer : null,
              language: payload.answer_language,
            },
          ),
        )}
        ${typed
          ? html`<p>
              ${labelled(this.t("quiz.yourAnswer"), this.locale())} ${this.reading.text(typed, payload.answer_language, payload.prompt_language)}
            </p>`
          : nothing}
        ${!isChoiceQuiz(payload) && feedback.reveal_correct_answer && feedback.correct_answer
          ? html`<p>
              ${labelled(this.t("quiz.correctAnswer"), this.locale())}
              <strong>${this.reading.text(feedback.correct_answer, payload.answer_language, payload.prompt_language)}</strong>
            </p>`
          : nothing}
        ${feedback.contrastive_feedback ? html`<p>${this.t("quiz.contrastive")}</p>` : nothing}
        <div class="actions">
          ${this.pendingSession !== undefined
            ? html`<ll-button
                variant="primary"
                @click=${() => void this.advanceCommitted()}
                ?disabled=${this.loading}
                >${this.t("quiz.continue")}</ll-button
              >`
            : html`<ll-button
                variant="primary"
                @click=${() => void this.submitProvisional()}
                ?disabled=${this.loading}
                >${this.t(
                  feedback.result === "wrong" ? "quiz.showCorrection" : "quiz.continue",
                )}</ll-button
              >`}
          ${canReportFreeText(feedback)
            ? html`<ll-button
                @click=${() => void this.acceptReportedFreeText()}
                ?disabled=${this.loading}
                >${this.t("quiz.shouldAccept")}</ll-button
              >`
            : nothing}
        </div>
        ${this.pendingSession === undefined || feedback.result === "correct"
          ? nothing
          : html`<locklearn-lesson-links
                  .hass=${this.hass}
                  .profileId=${this.profile?.profile_id ?? ""}
                  .trackId=${this.session?.track_id ?? ""}
                  .itemId=${this.session?.current_question?.learning_item_id ?? ""}
                  .language=${this.locale()}
                ></locklearn-lesson-links>`}
      </div>
    `;
  }

  private feedbackLabel(result: QuizFeedback["result"]): string {
    if (result === "correct") return this.t("quiz.correct");
    if (result === "wrong") return this.t("quiz.wrong");
    if (result === "idk") return this.t("quiz.idkFeedback");
    return this.t("quiz.unrecognized");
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
