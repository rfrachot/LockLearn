import { LitElement, css, html, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import { keyed } from "lit/directives/keyed.js";

import "./concerned-cards";
import "./draw-practice";
import "./exercise-view";
import { readValidity, validityText } from "./lesson-model";
import "./lesson-section";
import { exercisePayload } from "./exercise-model";
import { scriptOf } from "./practice-model";

import { renderContentBlock } from "./content-renderer";
import { languageFallback, translate, type UiLanguage } from "./i18n";
import { findReadyAlternative, type ReadyAlternative } from "./next-action";
import { navigateToRoute } from "./router";
import {
  canAnswerProfile,
  isIntroductionQuestion,
  isResumableLearnSession,
  questionAvailableAtMs,
  scheduledLearningReminderAt,
  scheduledLearningWaitingCount,
  shouldShowKnownAlreadyBulkGuard,
} from "./learn-model";
import {
  answerSession,
  armReadyReminder,
  cancelReadyReminder,
  completeSession,
  endSession,
  createCardAnnotation,
  getReadyReminderStatus,
  getCalibrationFollowupStatus,
  getSession,
  getSessionAvailability,
  learnCardInstead,
  listNotificationTargets,
  reportQuestion,
  setCardUserState,
  startCalibrationFollowup,
  startCalibrationSession,
  startLearnSession,
  startQuizSession,
  type CalibrationFollowupStatus,
  type ConcernedCardsFilter,
  type DashboardResponse,
  type DashboardTrack,
  type HomeAssistantLike,
  type ReadyReminderStatus,
  type SessionAvailability,
  type SessionQuestion,
  type SessionState,
  type VisibleProfile,
  type LearnCardPresentation,
} from "./protocol";
import { ReadingAid, readingChoice } from "./reading-aid";
import { pictureOf } from "./illustrations";
import {
  dueText,
  fillText,
  labelled,
  renderBlockers,
  renderChoices,
  renderCelebration,
  renderCockpit,
  renderPicture,
  sessionProgress,
  trackLabel,
  sessionStyles,
  type Translate,
} from "./session-ui";

function nowMs(): number {
  return globalThis.performance?.now() ?? Date.now();
}

export class LockLearnLearnView extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistantLike;
  @property({ attribute: false }) profile?: VisibleProfile;
  @property({ attribute: false }) dashboard?: DashboardResponse;
  @property({ attribute: false }) externalSession?: SessionState;

  @state() private trackId = "";
  @state() private session?: SessionState;
  @state() private loading = false;
  @state() private errorMessage = "";
  @state() private notice = "";
  @state() private revealed = false;
  @state() private hintUsed = false;
  @state() private pendingIdk = false;
  @state() private pendingIdkLatency?: number;
  @state() private mnemonic = "";
  @state() private reportMessage = "";
  @state() private waitingUntil?: string;
  @state() private availability?: SessionAvailability;
  @state() private forceEarlyCurrent = false;
  @state() private reminder?: ReadyReminderStatus;
  @state() private submissionSlow = false;
  @state() private retryRequest?: {
    session: SessionState;
    questionId: string;
    answer: Record<string, unknown>;
  };
  @state() private lastKnownCardKey?: string;
  @state() private knownNoticeVisible = false;
  @state() private concernedFilter?: ConcernedCardsFilter;
  @state() private readyAlternative?: ReadyAlternative;
  /** Open the level test choice right away, as asked from "My learning". */
  @property({ type: Boolean }) levelTest = false;

  @state() private calibrationSetup = false;
  @state() private calibrationSize = 20;
  @state() private hasNotificationTarget = false;
  @state() private knownBulkGuardVisible = false;
  @state() private calibrationFollowup?: CalibrationFollowupStatus;

  private readonly reading = new ReadingAid(this, () => ({
    hass: this.hass,
    profileId: this.profile?.profile_id,
    trackId: this.session?.track_id ?? this.trackId,
    version: `${readingChoice(this.profile?.settings)}|${this.session?.id ?? ""}`,
  }));

  private announced = false;
  private questionStartedAt = nowMs();
  private questionId: string | null = null;
  private availabilityTimer?: ReturnType<typeof globalThis.setTimeout>;
  private nextDueTimer?: ReturnType<typeof globalThis.setTimeout>;
  private submissionTimer?: ReturnType<typeof globalThis.setTimeout>;
  private knownUndoTimer?: ReturnType<typeof globalThis.setTimeout>;
  private readonly refreshOnReturn = () => {
    if (document.visibilityState === "visible") void this.refreshAvailability();
  };

  private endedSessionId?: string;
  /** The sign being written under an introduction, empty when closed. */
  @state() private writing = "";

  static styles = [
    sessionStyles,
    css`
      .content {
        display: grid;
        gap: var(--ll-space-3);
      }

      .answer {
        padding-top: var(--ll-space-4);
        border-top: 1px solid var(--ll-line);
      }

      .sheet-body {
        padding-top: var(--ll-space-4);
      }

      .known-snackbar {
        position: sticky;
        z-index: 1;
        bottom: calc(var(--ll-bottom-inset, 0px) + max(16px, env(safe-area-inset-bottom)));
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--ll-space-3);
        padding: var(--ll-space-3) var(--ll-space-4);
        border: 1px solid var(--ll-line);
        border-radius: var(--ll-radius-control);
        background: var(--ll-surface);
        box-shadow: var(--ll-shadow);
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
    this.clearAvailabilityTimer();
    if (this.nextDueTimer !== undefined) globalThis.clearTimeout(this.nextDueTimer);
    if (this.submissionTimer !== undefined) globalThis.clearTimeout(this.submissionTimer);
    if (this.knownUndoTimer !== undefined) globalThis.clearTimeout(this.knownUndoTimer);
    globalThis.removeEventListener("focus", this.refreshOnReturn);
    globalThis.removeEventListener("online", this.refreshOnReturn);
    globalThis.removeEventListener("pageshow", this.refreshOnReturn);
    document.removeEventListener("visibilitychange", this.refreshOnReturn);
    super.disconnectedCallback();
  }

  protected willUpdate(changed: Map<PropertyKey, unknown>): void {
    if (changed.has("levelTest") && this.levelTest) this.calibrationSetup = true;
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
      this.externalSession.profile_id === this.profile.profile_id
    ) {
      this.trackId = this.externalSession.track_id ?? this.trackId;
      this.applySession(this.externalSession);
      // Home opens ordinary sessions the same way.
      if (this.externalSession.settings.leeches_only === true) {
        this.notice = this.t("learn.targetedSession");
      }
      this.dispatchEvent(
        new CustomEvent("locklearn-session-handoff-consumed", {
          bubbles: true,
          composed: true,
        }),
      );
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
    this.session = undefined;
    this.errorMessage = "";
    this.notice = "";
    this.resetQuestionUi();
    void this.refreshAvailability();
  }

  private resetQuestionUi(): void {
    this.clearAvailabilityTimer();
    this.waitingUntil = undefined;
    this.revealed = false;
    this.hintUsed = false;
    this.pendingIdk = false;
    this.pendingIdkLatency = undefined;
    this.mnemonic = "";
    this.reportMessage = "";
    this.notice = "";
    this.forceEarlyCurrent = false;
    this.questionStartedAt = nowMs();
    this.questionId = this.session?.current_question?.question_id ?? null;
  }

  private clearAvailabilityTimer(): void {
    if (this.availabilityTimer !== undefined) {
      globalThis.clearTimeout(this.availabilityTimer);
      this.availabilityTimer = undefined;
    }
  }

  private scheduleCurrentQuestionAvailability(): void {
    const availableAt = questionAvailableAtMs(this.session?.current_question);
    if (availableAt === null || availableAt <= Date.now()) return;
    this.waitingUntil = new Date(availableAt).toISOString();
    this.availabilityTimer = globalThis.setTimeout(() => {
      this.availabilityTimer = undefined;
      this.waitingUntil = undefined;
      this.questionStartedAt = nowMs();
    }, availableAt - Date.now());
  }

  private applySession(session: SessionState): void {
    const nextQuestionId = session.current_question?.question_id ?? null;
    const changed = nextQuestionId !== this.questionId;
    this.session = session;
    if (changed) {
      this.resetQuestionUi();
      this.scheduleCurrentQuestionAvailability();
    }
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
        "learn",
      );
      this.readyAlternative = this.availability.available_now === 0
        ? await findReadyAlternative(this.hass, this.dashboard, this.trackId, "learn")
        : undefined;
      this.reminder = await getReadyReminderStatus(
        this.hass,
        this.profile.profile_id,
        this.trackId,
        "learn",
      );
      this.hasNotificationTarget = (
        await listNotificationTargets(this.hass, this.profile.profile_id)
      ).some((target) => target.enabled);
      this.calibrationFollowup = await getCalibrationFollowupStatus(
        this.hass,
        this.profile.profile_id,
        this.trackId,
      );
      if (this.nextDueTimer !== undefined) globalThis.clearTimeout(this.nextDueTimer);
      const deadlines = [
        scheduledLearningReminderAt(this.availability),
        this.availability.next_available_at_utc,
      ]
        .filter((value): value is string => value !== null)
        .map((value) => Date.parse(value))
        .filter((value) => !Number.isNaN(value) && value > Date.now())
        .sort((left, right) => left - right);
      const nextRefreshAt = deadlines[0];
      if (nextRefreshAt !== undefined) {
        const delay = nextRefreshAt - Date.now();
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
      this.calibrationFollowup = undefined;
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
      if (alternative.mode === "learn") {
        this.trackId = alternative.trackId;
        this.session = undefined;
        this.resetQuestionUi();
        this.applySession(await startLearnSession(
          this.hass,
          this.profile.profile_id,
          alternative.trackId,
        ));
        await this.refreshAvailability();
        return;
      }
      const session = await startQuizSession(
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
    return dueText(value, this.locale(), this.t("learn.inAbout"), this.profile?.timezone);
  }

  private continueCurrentEarly(): void {
    this.clearAvailabilityTimer();
    this.waitingUntil = undefined;
    this.forceEarlyCurrent = true;
    this.questionStartedAt = nowMs();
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
        this.notice = this.t("learn.answerApplied");
      } else {
        this.loading = false;
        this.submissionSlow = true;
        this.notice = this.t("learn.answerNotConfirmed");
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
        this.notice = this.t("learn.answerApplied");
        return;
      }
      this.applySession(await answerSession(
        this.hass,
        request.session,
        request.questionId,
        request.answer,
      ));
      this.retryRequest = undefined;
      this.endSubmissionWatch();
      await this.refreshAvailability();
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
      this.reminder = await armReadyReminder(this.hass, this.profile.profile_id, this.trackId, "learn");
      this.notice = this.t("learn.reminderArmed");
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
      this.reminder = await cancelReadyReminder(this.hass, this.profile.profile_id, this.trackId, "learn");
      this.notice = this.t("learn.reminderCancelled");
    } finally {
      this.loading = false;
    }
  }

  private openCalibrationSetup(): void {
    this.calibrationSetup = true;
  }

  private closeCalibrationSetup(): void {
    this.calibrationSetup = false;
  }

  private async startCalibration(): Promise<void> {
    if (this.hass === undefined || this.profile === undefined || this.trackId === "") return;
    this.loading = true;
    this.errorMessage = "";
    try {
      const session = await startCalibrationSession(
        this.hass,
        this.profile.profile_id,
        this.trackId,
        this.calibrationSize,
      );
      this.calibrationSetup = false;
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

  private bulkGuardStorageKey(sessionId: string): string {
    return `locklearn:known-bulk-guard:${sessionId}`;
  }

  private maybeShowKnownBulkGuard(): void {
    if (this.session === undefined) return;
    if (!shouldShowKnownAlreadyBulkGuard(this.session.answers)) return;
    const key = this.bulkGuardStorageKey(this.session.id);
    if (globalThis.localStorage?.getItem(key) === "shown") return;
    globalThis.localStorage?.setItem(key, "shown");
    this.knownBulkGuardVisible = true;
  }

  private dismissKnownBulkGuard(): void {
    this.knownBulkGuardVisible = false;
  }

  private startCalibrationFromBulkGuard(): void {
    this.knownBulkGuardVisible = false;
    this.calibrationSetup = true;
  }

  private async markKnownAlready(question: SessionQuestion): Promise<void> {
    this.lastKnownCardKey = question.card_key;
    const applied = await this.learningAction("known_already");
    if (!applied) {
      this.lastKnownCardKey = undefined;
      return;
    }
    this.maybeShowKnownBulkGuard();
    if (this.lastKnownCardKey !== question.card_key) return;
    this.notice = "";
    this.knownNoticeVisible = true;
    if (this.knownUndoTimer !== undefined) globalThis.clearTimeout(this.knownUndoTimer);
    this.knownUndoTimer = globalThis.setTimeout(() => {
      this.knownUndoTimer = undefined;
      this.knownNoticeVisible = false;
      this.lastKnownCardKey = undefined;
    }, 8000);
  }

  private async undoKnownAlready(): Promise<void> {
    if (
      this.hass === undefined || this.profile === undefined || this.session === undefined ||
      this.session.track_id === null || this.lastKnownCardKey === undefined
    ) return;
    this.loading = true;
    try {
      await learnCardInstead(this.hass, this.profile.profile_id, this.session.track_id, this.lastKnownCardKey);
      this.lastKnownCardKey = undefined;
      this.knownNoticeVisible = false;
      if (this.knownUndoTimer !== undefined) globalThis.clearTimeout(this.knownUndoTimer);
      this.knownUndoTimer = undefined;
      this.notice = this.t("learn.knownUndone");
      await this.refreshAvailability();
    } catch (error) {
      this.errorMessage = error instanceof Error ? error.message : String(error);
    } finally {
      this.loading = false;
    }
  }
  private async start(allowEarlyLearning = false): Promise<void> {
    if (
      this.hass === undefined ||
      this.profile === undefined ||
      this.trackId === "" ||
      !canAnswerProfile(this.profile)
    ) return;
    this.loading = true;
    this.errorMessage = "";
    this.notice = "";
    try {
      const session = await startLearnSession(
        this.hass,
        this.profile.profile_id,
        this.trackId,
        undefined,
        allowEarlyLearning,
      );
      this.applySession(session);
      await this.refreshAvailability();
    } catch (error) {
      this.errorMessage = error instanceof Error ? error.message : String(error);
    } finally {
      this.loading = false;
    }
  }

  private async resume(): Promise<void> {
    const last = this.selectedTrack()?.last_session;
    if (this.hass === undefined || !isResumableLearnSession(last)) return;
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
    if (this.hass === undefined || !isResumableLearnSession(last)) return;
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
        this.notice = this.t("learn.reloaded");
        return;
      } catch {
        // Preserve the original error below.
      }
    }
    this.errorMessage = error instanceof Error ? error.message : String(error);
  }

  private async finalizeIfDone(session: SessionState): Promise<SessionState> {
    if (
      this.hass !== undefined &&
      session.status === "active" &&
      session.current_question === null &&
      session.question_count > 0
    ) {
      return completeSession(this.hass, session);
    }
    return session;
  }

  private async learningAction(
    action: "introduce" | "known_already" | "known" | "review" | "idk",
    latency?: number,
  ): Promise<boolean> {
    const question = this.session?.current_question;
    if (this.hass === undefined || this.session === undefined || question === null || question === undefined) return false;
    const requestSession = this.session;
    const requestAnswer = {
      kind: "learning",
      action,
      hint_used: this.hintUsed,
      presentation_to_answer_ms: latency ?? this.elapsedMs(),
      ...(this.forceEarlyCurrent ? { force_early: true } : {}),
    };
    this.retryRequest = {
      session: requestSession,
      questionId: question.question_id,
      answer: requestAnswer,
    };
    this.loading = true;
    this.errorMessage = "";
    this.beginSubmissionWatch();
    try {
      const answered = await answerSession(
        this.hass,
        requestSession,
        question.question_id,
        requestAnswer,
      );
      this.retryRequest = undefined;
      this.applySession(await this.finalizeIfDone(answered));
      await this.refreshAvailability();
      return true;
    } catch (error) {
      await this.recover(error);
      return false;
    } finally {
      this.loading = false;
      this.endSubmissionWatch();
    }
  }

  private reveal(): void {
    this.revealed = true;
  }

  private idk(): void {
    this.pendingIdkLatency = this.elapsedMs();
    this.pendingIdk = true;
    this.revealed = true;
  }

  private showHint(): void {
    this.hintUsed = true;
  }

  private async setUserState(userState: "suspended"): Promise<void> {
    const question = this.session?.current_question;
    if (
      this.hass === undefined ||
      this.profile === undefined ||
      this.session === undefined ||
      question === null ||
      question === undefined ||
      this.session.track_id === null
    ) return;
    this.loading = true;
    this.errorMessage = "";
    try {
      await setCardUserState(
        this.hass,
        this.profile.profile_id,
        this.session.track_id,
        question.card_key,
        userState,
      );
      const advanced = await answerSession(
        this.hass,
        this.session,
        question.question_id,
        { kind: "user_state", action: userState },
      );
      this.applySession(await this.finalizeIfDone(advanced));
      await this.refreshAvailability();
    } catch (error) {
      await this.recover(error);
    } finally {
      this.loading = false;
    }
  }

  private async report(): Promise<void> {
    const question = this.session?.current_question;
    if (
      this.hass === undefined ||
      this.profile === undefined ||
      this.session?.track_id === null ||
      this.session === undefined ||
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
        this.reportMessage,
      );
      this.notice = this.t("learn.reported");
      this.reportMessage = "";
    } catch (error) {
      this.errorMessage = error instanceof Error ? error.message : String(error);
    } finally {
      this.loading = false;
    }
  }

  private async saveMnemonic(): Promise<void> {
    const question = this.session?.current_question;
    if (
      this.hass === undefined ||
      this.profile === undefined ||
      question === null ||
      question === undefined ||
      this.mnemonic.trim() === ""
    ) return;
    this.loading = true;
    this.errorMessage = "";
    try {
      await createCardAnnotation(
        this.hass,
        this.profile.profile_id,
        question.card_key,
        this.mnemonic,
      );
      this.notice = this.t("learn.mnemonicSaved");
      this.mnemonic = "";
    } catch (error) {
      this.errorMessage = error instanceof Error ? error.message : String(error);
    } finally {
      this.loading = false;
    }
  }

  private renderReminderAction() {
    if (scheduledLearningReminderAt(this.availability) === null) return nothing;
    if (!this.hasNotificationTarget) {
      return html`<ll-button variant="quiet" @click=${() => navigateToRoute("settings")}
        >${this.t("learn.configureNotifications")}</ll-button
      >`;
    }
    return this.reminder?.active
      ? html`<ll-button
          variant="quiet"
          @click=${() => void this.cancelReminder()}
          ?disabled=${this.loading}
          >${this.t("learn.cancelReminder")}</ll-button
        >`
      : html`<ll-button
          variant="quiet"
          @click=${() => void this.armReminder()}
          ?disabled=${this.loading}
          >${this.t("learn.remindRecall")}</ll-button
        >`;
  }

  /** Returns the one useful date: the next recall, else the next available card. */
  private renderNextStep() {
    const nextRecall = scheduledLearningReminderAt(this.availability);
    const nextAvailable = this.availability?.next_available_at_utc ?? null;
    const at = nextRecall ?? nextAvailable;
    if (at === null) return nothing;
    const label =
      nextRecall !== null
        ? "learn.nextRecall"
        : this.availability?.next_available_reason === "new_quota"
          ? "learn.quotaReset"
          : "learn.nextAvailable";
    return html`<p class="muted">${labelled(this.t(label), this.locale())} <strong>${this.dueLabel(at)}</strong></p>`;
  }

  private renderContinueEarly(primary: boolean) {
    const availability = this.availability;
    if (availability === undefined || availability.forceable_early <= 0) return nothing;
    return html`
      <div class="actions">
        <ll-button
          variant=${primary ? "primary" : "secondary"}
          @click=${() => void this.start(true)}
          ?disabled=${this.loading}
          >${this.t("learn.continueNow")}</ll-button
        >
      </div>
      <p class="muted">
        ${this.t(availability.forceable_new > 0 ? "learn.overrideNewHelp" : "learn.continueEarlyHelp")}
      </p>
    `;
  }

  /** True while cards are on screen: the setup and the menu step aside. */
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
    if (!canAnswerProfile(this.profile)) {
      return html`<ll-card><p>${this.t("learn.readOnly")}</p></ll-card>`;
    }
    if (this.tracks().length === 0) {
      return html`<ll-card><p>${this.t("learn.noTracks")}</p></ll-card>`;
    }
    return html`
      <section class="stack">
        ${this.calibrationSetup
          ? this.renderCalibrationSetup()
          : this.session === undefined || this.session.question_count === 0
            ? this.renderSetup()
            : nothing}
        ${this.loading && this.session === undefined
          ? html`<div class="notice" role="status">${this.t("learn.loading")}</div>`
          : nothing}
        ${this.errorMessage
          ? html`<div class="error" role="alert">
              <strong>${this.t("learn.error")}</strong>
              <div>${this.errorMessage}</div>
            </div>`
          : nothing}
        ${this.submissionSlow
          ? html`<div class="notice" role="status" aria-live="polite">
              <strong>${this.t("learn.answerUnconfirmed")}</strong>
              <div class="actions">
                <ll-button @click=${() => void this.verifySubmission()}
                  >${this.t("learn.verify")}</ll-button
                >
                ${this.retryRequest === undefined
                  ? nothing
                  : html`<ll-button @click=${() => void this.retrySubmission()}
                      >${this.t("learn.retryAnswer")}</ll-button
                    >`}
              </div>
            </div>`
          : nothing}
        ${this.notice
          ? html`<div class="notice" role="status" aria-live="polite">${this.notice}</div>`
          : nothing}
        ${this.renderSession()}
        <ll-sheet
          .open=${this.knownBulkGuardVisible}
          .heading=${this.t("learn.bulkGuardTitle")}
          .closeLabel=${this.t("common.close")}
          @ll-close=${this.dismissKnownBulkGuard}
        >
          <div class="setup sheet-body">
            <p>${this.t("learn.bulkGuardBody")}</p>
            <div class="actions">
              <ll-button variant="primary" @click=${this.startCalibrationFromBulkGuard}
                >${this.t("learn.bulkGuardCalibrate")}</ll-button
              >
              <ll-button @click=${this.dismissKnownBulkGuard}
                >${this.t("learn.bulkGuardContinue")}</ll-button
              >
            </div>
          </div>
        </ll-sheet>
        ${this.knownNoticeVisible && this.lastKnownCardKey !== undefined
          ? html`<div class="known-snackbar" role="status" aria-live="polite">
              <span>${this.t("learn.knownPending")}</span>
              <ll-button @click=${() => void this.undoKnownAlready()} ?disabled=${this.loading}
                >${this.t("learn.undo")}</ll-button
              >
            </div>`
          : nothing}
        ${this.concernedFilter === undefined
          ? nothing
          : html`<locklearn-concerned-cards
              .hass=${this.hass}
              .profileId=${this.profile.profile_id}
              .trackId=${this.trackId}
              .filter=${this.concernedFilter}
              .mode=${"learn"}
              .language=${this.locale()}
              .timeZone=${this.profile.timezone}
              @locklearn-concerned-cards-close=${this.closeConcerned}
              @locklearn-concerned-cards-changed=${() => void this.refreshAvailability()}
            ></locklearn-concerned-cards>`}
      </section>
    `;
  }

  private renderTrackChoice() {
    if (this.tracks().length < 2) return nothing;
    return html`
      <label class="field">
        <span>${this.t("learn.track")}</span>
        <select .value=${this.trackId} @change=${this.setTrack} ?disabled=${this.loading}>
          ${this.tracks().map(
            (track) => html`
              <option value=${track.track_id} ?selected=${track.track_id === this.trackId}>
                ${trackLabel(track, this.locale())}
              </option>
            `,
          )}
        </select>
      </label>
    `;
  }

  private renderCalibrationSetup() {
    return html`<ll-card>
      <section class="setup" aria-labelledby="calibration-title">
        <h2 id="calibration-title">${this.t("learn.calibrationTitle")}</h2>
        <p>${this.t("learn.calibrationHelp")}</p>
        ${this.renderTrackChoice()}
        ${renderChoices({
          name: "calibration-size",
          legend: this.t("learn.calibrationSize"),
          choices: ["20", "30", "40"].map((value) => ({ value, label: value })),
          value: String(this.calibrationSize),
          onChange: (value) => (this.calibrationSize = Number(value)),
          disabled: this.loading,
        })}
        <div class="actions">
          <ll-button
            variant="primary"
            @click=${() => void this.startCalibration()}
            ?disabled=${this.loading}
            >${this.t("learn.calibrationStart")}</ll-button
          >
          <ll-button @click=${this.closeCalibrationSetup} ?disabled=${this.loading}
            >${this.t("common.close")}</ll-button
          >
        </div>
      </section>
    </ll-card>`;
  }

  private renderSetup() {
    const availability = this.availability;
    const last = this.selectedTrack()?.last_session;
    const resumable =
      this.session === undefined &&
      isResumableLearnSession(last) &&
      last.session_id !== this.endedSessionId;
    const ready = availability?.available_now ?? 0;
    const early = !resumable && ready === 0 && (availability?.forceable_early ?? 0) > 0;
    const heading = resumable
      ? this.t("learn.resumeTitle")
      : ready > 0
        ? this.t(ready === 1 ? "home.learnOne" : "home.learn", { n: ready })
        : availability === undefined
          ? this.t("learn.title")
          : this.t("learn.noCardsReady");
    return html`
      <h1>${this.t("learn.title")}</h1>
      <ll-card lit>
        <div class="setup">
          ${this.renderTrackChoice()}
          <h2>${heading}</h2>
          ${resumable || ready > 0 ? nothing : this.renderNextStep()}
          ${early ? this.renderContinueEarly(true) : nothing}
          <div class="actions">
            ${resumable
              ? html`<ll-button variant="primary" @click=${this.resume} ?disabled=${this.loading}
                  >${this.t("learn.resume")}</ll-button
                >
                <ll-button @click=${() => void this.stop()} ?disabled=${this.loading}
                  >${this.t("learn.stop")}</ll-button
                >`
              : availability !== undefined && ready === 0
                ? nothing
                : html`<ll-button
                  variant="primary"
                  @click=${() => void this.start()}
                  ?disabled=${this.loading}
                  >${this.t("learn.start")}</ll-button
                >`}
            ${resumable ? nothing : this.renderSetupAlternatives(ready === 0 && !early)}
          </div>
          ${resumable ? html`<p class="muted">${this.t("session.stopHelp")}</p>` : nothing}
          <details>
            <summary>${this.t("learn.details")}</summary>
            <div class="details-body">
              <p class="muted">${this.t(resumable ? "learn.resumeHelp" : "learn.startHelp")}</p>
              ${availability === undefined
                ? nothing
                : html`<dl>
                      <dt>${this.t("learn.cardsLeft")}</dt>
                      <dd>${availability.new_cards}</dd>
                      <dt>${this.t("learn.startedCards")}</dt>
                      <dd>${availability.introduced_cards}</dd>
                      <dt>${this.t("learn.waitingCards")}</dt>
                      <dd>${scheduledLearningWaitingCount(availability)}</dd>
                      <dt>${this.t("learn.newQuotaRemaining")}</dt>
                      <dd>${availability.remaining_new_quota}</dd>
                    </dl>
                    ${ready === 0 && availability.next_available_at_utc === null
                      ? html`<p class="muted">${this.t("learn.noExactTime")}</p>`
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

  private renderSetupAlternatives(nothingReady: boolean) {
    const availability = this.availability;
    if (availability === undefined) return nothing;
    const alternative = this.readyAlternative === undefined
      ? nothing
      : html`<ll-button
          variant=${nothingReady ? "primary" : "secondary"}
          @click=${() => void this.openReadyAlternative()}
          ?disabled=${this.loading}
          >${this.t(
            this.readyAlternative.mode === "learn" ? "session.learnOther" : "session.quizOther",
            { track: this.readyAlternative.trackName },
          )}</ll-button
        >`;
    // With nothing ready here, what can be done elsewhere comes first.
    return html`
      ${nothingReady ? alternative : nothing}
      ${(this.calibrationFollowup?.pending_count ?? 0) > 0
        ? html`<ll-button
            @click=${() => void this.startCalibrationFollowup()}
            ?disabled=${this.loading}
            >${this.t("learn.calibrationFollowup")}</ll-button
          >`
        : availability.new_cards > 0
          ? html`<ll-button
              variant="quiet"
              @click=${this.openCalibrationSetup}
              ?disabled=${this.loading}
              >${this.t("learn.quickCalibration")}</ll-button
            >`
          : nothing}
      ${nothingReady ? nothing : alternative}
      ${this.renderReminderAction()}
    `;
  }

  private async startCalibrationFollowup(): Promise<void> {
    if (
      this.hass === undefined ||
      this.profile === undefined ||
      this.calibrationFollowup?.source_session_id === null ||
      this.calibrationFollowup?.source_session_id === undefined
    ) return;
    this.loading = true;
    this.errorMessage = "";
    try {
      const session = await startCalibrationFollowup(
        this.hass,
        this.profile.profile_id,
        this.trackId,
        this.calibrationFollowup.source_session_id,
      );
      this.applySession(session);
      await this.refreshAvailability();
    } catch (error) {
      this.errorMessage = error instanceof Error ? error.message : String(error);
    } finally {
      this.loading = false;
    }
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
    const question = this.session.current_question;
    if (question === null || this.session.status === "completed") return this.renderCompleted();
    return html`
      ${renderCockpit({
        progress: sessionProgress(this.session),
        progressLabel: this.t("learn.progress"),
        leaveLabel: this.t("session.leave"),
        onLeave: () => this.leave(),
        disabled: this.loading,
      })}
      ${keyed(
        question.question_id,
        this.waitingUntil !== undefined
          ? this.renderWaiting(this.waitingUntil)
          : exercisePayload(question) !== undefined
            ? this.renderExercise(question)
            : isIntroductionQuestion(question)
            ? this.renderIntroduction(question)
            : this.renderRetrieval(question),
      )}
    `;
  }

  private renderCompleted() {
    const ready = (this.availability?.available_now ?? 0) > 0;
    return html`<ll-card class="enter">
      <section class="setup">
        ${renderCelebration()}
        <h2>${this.t("learn.completed")}</h2>
        <p>${this.t("learn.completedBody")}</p>
        ${this.renderNextStep()} ${ready ? nothing : this.renderContinueEarly(true)}
        <div class="actions">
          ${ready
            ? html`<ll-button
                variant="primary"
                @click=${() => void this.start()}
                ?disabled=${this.loading}
                >${this.t("learn.newSession")}</ll-button
              >`
            : html`<ll-button @click=${() => navigateToRoute("home")}
                >${this.t("session.home")}</ll-button
              >`}
          ${this.renderReminderAction()}
        </div>
      </section>
    </ll-card>`;
  }

  private renderWaiting(waitingUntil: string) {
    return html`
      <ll-card aria-live="polite">
        <div class="question">
          <h2>${this.t("learn.waiting")}</h2>
          <p>
            ${this.t("learn.waitingUntil")}
            <time datetime=${waitingUntil}><strong>${this.dueLabel(waitingUntil)}</strong></time>
          </p>
          <div class="actions">
            <ll-button
              variant="primary"
              @click=${this.continueCurrentEarly}
              ?disabled=${this.loading}
              >${this.t("learn.continueNow")}</ll-button
            >
          </div>
          <details>
            <summary>${this.t("session.why")}</summary>
            <div class="details-body muted">
              <p>${this.t("learn.waitingBody")}</p>
              <p>${this.t("learn.waitingExplain")}</p>
            </div>
          </details>
        </div>
      </ll-card>
    `;
  }

  /** Only shown with the answer, or while the card is introduced: it would tell it. */
  private cardPicture(presentation: LearnCardPresentation): string | undefined {
    return pictureOf(
      ...[...presentation.prompt.blocks, ...presentation.answer.blocks].map((block) => ({
        text: typeof block.payload.text === "string" ? block.payload.text : null,
        language: block.language_tag,
      })),
    );
  }

  private async exerciseDone(event: CustomEvent<{ session: SessionState }>): Promise<void> {
    this.loading = true;
    try {
      this.applySession(await this.finalizeIfDone(event.detail.session));
      await this.refreshAvailability();
    } catch (error) {
      await this.recover(error);
    } finally {
      this.loading = false;
    }
  }

  private renderExercise(question: SessionQuestion) {
    const example = isIntroductionQuestion(question);
    return html`<ll-card lit class="enter">
      ${example
        ? html`<div class="chips"><ll-chip tone="active">${this.t("learn.introduction")}</ll-chip></div>`
        : nothing}
      <locklearn-exercise
        .hass=${this.hass}
        .session=${this.session}
        .question=${question}
        .language=${this.locale()}
        .early=${this.forceEarlyCurrent}
        @ll-exercise-session=${(event: CustomEvent<{ session: SessionState }>) =>
          this.applySession(event.detail.session)}
        @ll-exercise-done=${(event: CustomEvent<{ session: SessionState }>) =>
          void this.exerciseDone(event)}
      >
        ${example
          ? html`<p class="muted">${this.t("exercise.exampleHelp")}</p>
              <div class="actions">
                <ll-button
                  variant="primary"
                  @click=${() => void this.learningAction("introduce")}
                  ?disabled=${this.loading}
                  >${this.t("exercise.startLabel")}</ll-button
                >
                <ll-button
                  @click=${() => void this.markKnownAlready(question)}
                  ?disabled=${this.loading}
                  >${this.t("learn.knownAlready")}</ll-button
                >
              </div>`
          : nothing}
        ${this.renderCardOptions()}
      </locklearn-exercise>
    </ll-card>`;
  }

  private renderValidity(question: SessionQuestion) {
    const period = validityText(readValidity(question.payload.validity), this.locale(), this.t);
    return period === "" ? nothing : html`<p class="muted">${period}</p>`;
  }

  private renderIntroduction(question: SessionQuestion) {
    const presentation = question.payload.presentation;
    if (presentation === undefined) return nothing;
    const last = question.position + 1 >= (this.session?.question_count ?? 0);
    // あ is introduced with "a": romaji would only repeat it.
    const introducedAs = presentation.introduction_blocks.find(
      (block) => block.language_tag === "ja-Latn",
    )?.language_tag;
    return html`
      <ll-card lit class="enter">
        <article class="question">
          <div class="chips"><ll-chip tone="active">${this.t("learn.introduction")}</ll-chip></div>
          ${this.renderValidity(question)}
          ${renderPicture(this.cardPicture(presentation))}
          <div class="content">
            ${presentation.introduction_blocks.map((block, index) =>
              renderContentBlock(block, index === 0, this.reading.block(introducedAs)),
            )}
          </div>
          <p class="muted">${this.t("learn.introductionHelp")}</p>
          ${this.renderWriting(presentation)}
          <div class="actions">
            <ll-button
              variant="primary"
              @click=${() => void this.learningAction("introduce")}
              ?disabled=${this.loading}
              >${this.t(last ? "learn.continueSession" : "learn.nextCard")}</ll-button
            >
            <ll-button
              @click=${() => void this.markKnownAlready(question)}
              ?disabled=${this.loading}
              >${this.t("learn.knownAlready")}</ll-button
            >
          </div>
          ${this.renderCardOptions()}
        </article>
      </ll-card>
    `;
  }

  /** Writing a new sign helps to remember its shape. It never changes the card. */
  private renderWriting(presentation: LearnCardPresentation) {
    const texts = [presentation.prompt, presentation.answer].flatMap((facet) =>
      facet.blocks.map((block) => block.payload.text),
    );
    const characters = [
      ...new Set(
        texts.flatMap((text) => (typeof text === "string" ? [...text] : [])),
      ),
    ].filter((character) => scriptOf(character) !== null);
    if (characters.length === 0) return nothing;
    const chosen = characters.includes(this.writing) ? this.writing : characters[0];
    return html`<details
      @toggle=${(event: Event) =>
        (this.writing = (event.target as HTMLDetailsElement).open ? chosen : "")}
    >
      <summary>${this.t("draw.learnToWrite")}</summary>
      ${this.writing === ""
        ? nothing
        : html`<div class="details-body">
            ${characters.length === 1
              ? nothing
              : renderChoices<string>({
                  name: "writing",
                  legend: this.t("draw.which"),
                  choices: characters.map((value) => ({ value, label: value })),
                  value: chosen,
                  onChange: (value) => (this.writing = value),
                })}
            <locklearn-draw-practice
              .hass=${this.hass}
              .profileId=${this.profile?.profile_id ?? ""}
              .character=${chosen}
            ></locklearn-draw-practice>
          </div>`}
    </details>`;
  }

  private renderRetrieval(question: SessionQuestion) {
    const presentation = question.payload.presentation;
    if (presentation === undefined) return nothing;
    const hintBlocks = [...presentation.hint_blocks, ...presentation.mnemonic_blocks];
    return html`
      <ll-card lit class="enter">
        <article class="question">
          ${this.renderValidity(question)}
          ${this.revealed
            ? nothing
            : html`<p class="muted">${this.t("learn.answerMentally")}</p>`}
          <div class="content">
            ${presentation.context.flatMap((facet) =>
              facet.blocks.map((block) => renderContentBlock(block)),
            )}
            ${presentation.prompt.blocks.map((block) =>
              renderContentBlock(block, true, this.reading.block(presentation.answer.language_tag)),
            )}
          </div>
          ${this.hintUsed
            ? html`
                <div class="notice" role="status">
                  ${hintBlocks.map((block) => renderContentBlock(block))}
                  <p class="muted">${this.t("learn.hintUsed")}</p>
                </div>
              `
            : nothing}
          ${this.revealed
            ? html`
                ${renderPicture(this.cardPicture(presentation))}
                <div class="content answer" role="status">
                  <h3>${this.t("learn.answer")}</h3>
                  ${presentation.answer.blocks.map((block) =>
                    renderContentBlock(block, true, this.reading.block(presentation.prompt.language_tag)),
                  )}
                  ${presentation.example_blocks.map((block) => renderContentBlock(block))}
                  ${this.pendingIdk ? html`<p>${this.t("learn.feedbackIdk")}</p>` : nothing}
                </div>
              `
            : nothing}
          <div class="actions">
            ${!this.revealed
              ? html`
                  <ll-button variant="primary" @click=${this.reveal} ?disabled=${this.loading}
                    >${this.t("learn.reveal")}</ll-button
                  >
                  <ll-button @click=${this.idk} ?disabled=${this.loading}
                    >${this.t("learn.idk")}</ll-button
                  >
                  ${hintBlocks.length > 0 && !this.hintUsed
                    ? html`<ll-button
                        variant="quiet"
                        @click=${this.showHint}
                        ?disabled=${this.loading}
                        >${this.t("learn.hint")}</ll-button
                      >`
                    : nothing}
                `
              : this.pendingIdk
                ? html`<ll-button
                    variant="primary"
                    @click=${() => void this.learningAction("idk", this.pendingIdkLatency)}
                    ?disabled=${this.loading}
                    >${this.t("learn.continueSession")}</ll-button
                  >`
                : html`
                    <ll-button
                      variant="primary"
                      @click=${() => void this.learningAction("known")}
                      ?disabled=${this.loading}
                      >${this.t("learn.known")}</ll-button
                    >
                    <ll-button
                      @click=${() => void this.learningAction("review")}
                      ?disabled=${this.loading}
                      >${this.t("learn.review")}</ll-button
                    >
                  `}
          </div>
          ${this.revealed
            ? html`<locklearn-lesson-links
                .hass=${this.hass}
                .profileId=${this.profile?.profile_id ?? ""}
                .trackId=${this.session?.track_id ?? ""}
                .itemId=${question.learning_item_id}
                .language=${this.locale()}
              ></locklearn-lesson-links>`
            : nothing}
          ${this.renderCardOptions()}
        </article>
      </ll-card>
    `;
  }

  /** Rare actions on the card: kept, but out of the way of the answer. */
  private renderCardOptions() {
    return html`
      <details>
        <summary>${this.t("learn.cardOptions")}</summary>
        <div class="details-body">
          <label class="field">
            <span>${this.t("learn.mnemonic")}</span>
            <textarea
              .value=${this.mnemonic}
              placeholder=${this.t("learn.mnemonicPlaceholder")}
              @input=${(event: Event) => {
                const target = event.currentTarget;
                if (target instanceof HTMLTextAreaElement) this.mnemonic = target.value;
              }}
            ></textarea>
          </label>
          <div class="actions">
            <ll-button
              @click=${() => void this.saveMnemonic()}
              ?disabled=${this.loading || this.mnemonic.trim() === ""}
              >${this.t("learn.saveMnemonic")}</ll-button
            >
            <ll-button
              variant="quiet"
              @click=${() => void this.setUserState("suspended")}
              ?disabled=${this.loading}
              >${this.t("learn.suspend")}</ll-button
            >
            <ll-button variant="quiet" @click=${() => void this.report()} ?disabled=${this.loading}
              >${this.t("learn.report")}</ll-button
            >
          </div>
        </div>
      </details>
    `;
  }
}

if (
  globalThis.customElements !== undefined &&
  customElements.get("locklearn-learn-view") === undefined
) {
  customElements.define("locklearn-learn-view", LockLearnLearnView);
}

declare global {
  interface HTMLElementTagNameMap {
    "locklearn-learn-view": LockLearnLearnView;
  }
}
