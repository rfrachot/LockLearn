import { LitElement, css, html, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import { keyed } from "lit/directives/keyed.js";

import type {
  DashboardResponse,
  ExamAttemptSummary,
  ExamResult,
  HomeAssistantLike,
  SessionState,
  VisibleProfile,
} from "./protocol";
import {
  answerExam,
  finishExam,
  getExamHistory,
  getExamResult,
  getSession,
  setExamPaused,
  startExam,
} from "./protocol";
import { interfaceLanguage, translate, type UiLanguage } from "./i18n";
import { quizInstruction } from "./quiz-model";
import {
  contentText,
  fillText,
  labelled,
  renderCockpit,
  sessionProgress,
  sessionStyles,
  type Translate,
} from "./session-ui";

const CONTENT_TYPES = ["vocabulary", "kanji", "grammar", "expression", "sentence"] as const;

function fieldValue(event: Event): string {
  return (event.currentTarget as HTMLInputElement | HTMLSelectElement).value;
}

export class LockLearnExamView extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistantLike;
  @property({ attribute: false }) profile?: VisibleProfile;
  @property({ attribute: false }) dashboard?: DashboardResponse;

  @state() private trackId = "";
  @state() private count = 20;
  @state() private contentTypes: string[] = [];
  @state() private direction: "any" | "forward" | "reverse" = "any";
  @state() private packId = "";
  @state() private level = "";
  @state() private tags = "";
  @state() private shuffle = true;
  @state() private optionCount = 4;
  @state() private session?: SessionState;
  @state() private result?: ExamResult;
  @state() private history: ExamAttemptSummary[] = [];
  @state() private busy = false;
  @state() private error = "";

  static styles = [
    sessionStyles,
    css`
      .ask {
        color: var(--ll-muted);
        font-size: var(--ll-text-lead);
      }

      .mistake {
        border-inline-start: 3px solid var(--ll-lamp-text);
      }
    `,
  ];

  private announced = false;

  /** True while a question is on screen: the menu steps aside. */
  private isRunning(): boolean {
    return this.session?.status === "active" && Boolean(this.session.current_question);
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
  }

  protected updated(changes: Map<PropertyKey, unknown>): void {
    this.announce();
    if (changes.has("profile")) {
      this.session = undefined;
      this.result = undefined;
      this.trackId = this.dashboard?.tracks[0]?.track_id ?? "";
      this.history = [];
      if (this.hass && this.profile) void this.loadHistory(this.profile.profile_id);
    }
    if (changes.has("dashboard")) {
      const tracks = this.dashboard?.tracks ?? [];
      if (!tracks.some((track) => track.track_id === this.trackId)) {
        this.trackId = tracks[0]?.track_id ?? "";
      }
    }
  }

  private async loadHistory(profileId: string): Promise<void> {
    try {
      const response = await getExamHistory(this.hass!, profileId);
      if (this.profile?.profile_id === profileId) this.history = response.items;
    } catch {
      // History is supplementary; the active/resumable session remains usable.
    }
  }

  private async perform(operation: () => Promise<void>): Promise<void> {
    if (this.busy) return;
    this.busy = true;
    this.error = "";
    try { await operation(); }
    catch (err) { this.error = err instanceof Error ? err.message : String(err); }
    finally { this.busy = false; }
  }

  private begin(): void {
    void this.perform(async () => {
      if (!this.hass || !this.profile || !this.trackId) return;
      this.session = await startExam(this.hass, this.profile.profile_id, this.trackId, {
        requestedCards: this.count,
        contentTypes: this.contentTypes.length ? this.contentTypes : undefined,
        direction: this.direction,
        packId: this.packId.trim() || undefined,
        levels: this.level.trim() ? [this.level.trim()] : undefined,
        tags: this.tags.split(",").map(tag => tag.trim()).filter(Boolean),
        shuffle: this.shuffle,
        optionCount: this.optionCount,
      });
      this.result = undefined;
      await this.loadHistory(this.profile.profile_id);
    });
  }

  private pause(): void {
    void this.perform(async () => {
      if (!this.hass || !this.session || this.session.status !== "active") return;
      this.session = await setExamPaused(this.hass, this.session, true);
    });
  }

  private resume(): void {
    void this.perform(async () => {
      const last = this.dashboard?.tracks.find(t => t.track_id === this.trackId)?.last_session;
      if (!this.hass || last?.session_type !== "exam") return;
      this.session = await getSession(this.hass, last.session_id);
      if (this.session.status === "completed") {
        this.result = await getExamResult(this.hass, this.session.id);
      }
    });
  }

  private resumePaused(): void {
    void this.perform(async () => {
      if (!this.hass || !this.session || this.session.status !== "paused") return;
      this.session = await this.hass.callWS<SessionState>({
        type: "locklearn/session/pause",
        session_id: this.session.id,
        expected_version: this.session.version,
        paused: false,
      });
    });
  }

  private openHistory(attempt: ExamAttemptSummary): void {
    void this.perform(async () => {
      if (!this.hass) return;
      const session = await getSession(this.hass, attempt.attempt_id);
      this.session = session;
      this.result = attempt.status === "completed"
        ? await getExamResult(this.hass, attempt.attempt_id)
        : undefined;
      if (session.track_id) this.trackId = session.track_id;
    });
  }

  private answer(selectedAnswerId: string | null): void {
    void this.perform(async () => {
      if (!this.hass || !this.session?.current_question) return;
      this.session = await answerExam(
        this.hass, this.session, this.session.current_question.question_id, selectedAnswerId,
      );
    });
  }

  private finish(): void {
    void this.perform(async () => {
      if (!this.hass || !this.session) return;
      const response = await finishExam(this.hass, this.session);
      this.session = response.session;
      this.result = response.result;
      await this.loadHistory(this.profile?.profile_id ?? "");
    });
  }

  private locale(): UiLanguage {
    return interfaceLanguage(this.hass);
  }

  private readonly t: Translate = (key, values) =>
    fillText(translate(this.locale(), key), values);

  private readOnly(): boolean {
    return this.profile?.role === "viewer";
  }

  private back(): void {
    this.session = undefined;
    this.result = undefined;
    this.error = "";
    this.dispatchEvent(new CustomEvent("locklearn-session-left", { bubbles: true, composed: true }));
  }

  protected render() {
    if (!this.profile) return html`<ll-card><p>${this.t("exam.noProfile")}</p></ll-card>`;
    return html`<section class="stack">
      ${this.session === undefined
        ? this.renderSetup()
        : this.result !== undefined
          ? this.renderResult(this.result)
          : this.session.status === "paused"
            ? this.renderPaused()
            : this.renderRunning(this.session)}
      ${this.error ? html`<p class="error" role="alert">${this.error}</p>` : nothing}
    </section>`;
  }

  private renderSetup() {
    const tracks = this.dashboard?.tracks ?? [];
    const last = tracks.find((track) => track.track_id === this.trackId)?.last_session;
    const resumable =
      last?.session_type === "exam" && ["active", "paused", "completed"].includes(last.status);
    const unfinished = resumable && last.status !== "completed";
    return html`
      <h1>${this.t("exam.title")}</h1>
      <ll-card lit>
        <div class="setup">
          <h2>${this.t("exam.setupTitle")}</h2>
          <p>${this.t("exam.rules")}</p>
          ${tracks.length < 2 ? nothing : html`<label class="field">
            <span>${this.t("learn.track")}</span>
            <select
              .value=${this.trackId}
              @change=${(event: Event) => (this.trackId = fieldValue(event))}
            >
              ${tracks.map(
                (track) => html`<option
                  value=${track.track_id}
                  ?selected=${track.track_id === this.trackId}
                >
                  ${track.name}
                </option>`,
              )}
            </select>
          </label>`}
          <label class="field">
            <span>${this.t("exam.count")}</span>
            <select
              .value=${String(this.count)}
              @change=${(event: Event) => (this.count = Number(fieldValue(event)))}
            >
              ${[10, 20, 30, 40].map(
                (n) => html`<option value=${n} ?selected=${n === this.count}>${n}</option>`,
              )}
            </select>
          </label>
          <div class="actions">
            ${this.readOnly()
              ? nothing
              : html`<ll-button
                  variant=${unfinished ? "secondary" : "primary"}
                  @click=${this.begin}
                  ?disabled=${this.busy || !this.trackId}
                  >${this.t("exam.start")}</ll-button
                >`}
            ${resumable
              ? html`<ll-button
                  variant=${unfinished ? "primary" : "secondary"}
                  @click=${this.resume}
                  ?disabled=${this.busy}
                  >${this.t(unfinished ? "exam.resume" : "exam.seeLast")}</ll-button
                >`
              : nothing}
          </div>
          <details>
            <summary>${this.t("exam.options")}</summary>
            <div class="details-body">${this.renderExamOptions()}</div>
          </details>
        </div>
      </ll-card>
      ${this.history.length === 0
        ? nothing
        : html`<ll-card>
            <div class="setup">
              <h2>${this.t("exam.history")}</h2>
              <ul class="options">
                ${this.history.map(
                  (attempt) => html`<li>
                    <button
                      class="option"
                      @click=${() => this.openHistory(attempt)}
                      ?disabled=${this.busy}
                    >
                      <span>${this.date(attempt.started_at_utc)}</span>
                      <small
                        >${attempt.status === "completed"
                          ? `${attempt.correct_count} / ${attempt.question_count}`
                          : this.t("exam.unfinished")}</small
                      >
                    </button>
                  </li>`,
                )}
              </ul>
            </div>
          </ll-card>`}
    `;
  }

  /** A Pack without direction has one kind of text: nothing to choose between. */
  private hasDirection(): boolean {
    const track = this.dashboard?.tracks.find((item) => item.track_id === this.trackId);
    return track === undefined || track.target_language !== null;
  }

  private renderExamOptions() {
    const hasDirection = this.hasDirection();
    return html`
      ${hasDirection ? html`<fieldset class="choice-group">
        <legend>${this.t("exam.contentTypes")}</legend>
        <div class="choice-list">
          ${CONTENT_TYPES.map(
            (type) => html`<label class="choice">
              <input
                type="checkbox"
                .checked=${this.contentTypes.includes(type)}
                @change=${(event: Event) => {
                  const checked = (event.currentTarget as HTMLInputElement).checked;
                  this.contentTypes = checked
                    ? [...this.contentTypes, type]
                    : this.contentTypes.filter((value) => value !== type);
                }}
              />
              <span>${this.t(`exam.type.${type}`)}</span>
            </label>`,
          )}
        </div>
      </fieldset>
      <p class="muted">${this.t("exam.contentTypesHelp")}</p>
      <label class="field">
        <span>${this.t("exam.direction")}</span>
        <select
          .value=${this.direction}
          @change=${(event: Event) =>
            (this.direction = fieldValue(event) as typeof this.direction)}
        >
          ${(["any", "forward", "reverse"] as const).map(
            (value) => html`<option value=${value} ?selected=${value === this.direction}>
              ${this.t(`exam.direction.${value}`)}
            </option>`,
          )}
        </select>
      </label>` : nothing}
      <label class="field">
        <span>${this.t("exam.optionCount")}</span>
        <select
          .value=${String(this.optionCount)}
          @change=${(event: Event) => (this.optionCount = Number(fieldValue(event)))}
        >
          ${[2, 3, 4, 5, 6].map(
            (n) => html`<option value=${n} ?selected=${n === this.optionCount}>${n}</option>`,
          )}
        </select>
      </label>
      <label class="field">
        <span>${this.t("exam.pack")}</span>
        <input
          .value=${this.packId}
          @input=${(event: Event) => (this.packId = fieldValue(event))}
        />
      </label>
      <label class="field">
        <span>${this.t("exam.level")}</span>
        <input .value=${this.level} @input=${(event: Event) => (this.level = fieldValue(event))} />
      </label>
      <label class="field">
        <span>${this.t("exam.tags")}</span>
        <input .value=${this.tags} @input=${(event: Event) => (this.tags = fieldValue(event))} />
      </label>
      <label class="choice">
        <input
          type="checkbox"
          .checked=${this.shuffle}
          @change=${(event: Event) =>
            (this.shuffle = (event.currentTarget as HTMLInputElement).checked)}
        />
        <span>${this.t("exam.shuffle")}</span>
      </label>
    `;
  }

  private renderPaused() {
    return html`<ll-card lit>
      <div class="setup">
        <h2>${this.t("exam.paused")}</h2>
        <div class="actions">
          <ll-button variant="primary" @click=${this.resumePaused} ?disabled=${this.busy}
            >${this.t("exam.resume")}</ll-button
          >
          <ll-button @click=${this.back} ?disabled=${this.busy}>${this.t("exam.back")}</ll-button>
        </div>
      </div>
    </ll-card>`;
  }

  private renderRunning(session: SessionState) {
    const question = session.current_question;
    const quiz = question?.payload.quiz;
    if (!question || !quiz) {
      return html`<ll-card lit>
        <div class="setup">
          <h2>${this.t("exam.allAnswered")}</h2>
          <div class="actions">
            <ll-button
              variant="primary"
              @click=${this.finish}
              ?disabled=${this.busy || session.status !== "active" || this.readOnly()}
              >${this.t("exam.finish")}</ll-button
            >
          </div>
        </div>
      </ll-card>`;
    }
    const locked = this.busy || this.readOnly();
    return html`
      ${renderCockpit({
        progress: sessionProgress(session),
        progressLabel: this.t("exam.progress"),
        leaveLabel: this.t("session.leave"),
        onLeave: () => this.back(),
        disabled: this.busy,
      })}
      ${keyed(
        question.question_id,
        html`<ll-card lit class="enter">
        <article class="question">
          <h2 class="ask">${this.t(quizInstruction(quiz).key)}</h2>
          ${quiz.context_hint
            ? html`<p class="muted">
                ${labelled(this.t("quiz.context"), this.locale())} ${contentText(quiz.context_hint, quiz.context_language)}
              </p>`
            : nothing}
          <div class="prompt">${contentText(quiz.prompt_text, quiz.prompt_language)}</div>
          <div class="options" role="group" aria-label=${this.t("quiz.answers")}>
            ${quiz.options.map(
              (option) => html`<button
                class="option"
                ?disabled=${locked}
                @click=${() => this.answer(option.answer_id)}
              >
                <span>${contentText(option.text, option.language)}</span>
              </button>`,
            )}
            <ll-button ?disabled=${locked} @click=${() => this.answer(null)}
              >${this.t("quiz.idk")}</ll-button
            >
          </div>
          <p class="muted">${this.t("exam.noCorrection")}</p>
          <div class="actions">
            <ll-button variant="quiet" @click=${this.pause} ?disabled=${locked}
              >${this.t("exam.pause")}</ll-button
            >
          </div>
        </article>
      </ll-card>`,
      )}
    `;
  }

  private renderResult(result: ExamResult) {
    const mistakes = result.questions.filter((question) => question.result !== "correct");
    return html`<ll-card>
        <div class="setup">
          <h2>${this.t("exam.score", { correct: result.correct, total: result.total })}</h2>
          <ll-progress
            .value=${result.correct}
            .max=${result.total}
            .label=${this.t("exam.scoreLabel")}
          ></ll-progress>
          <p class="muted">${this.percentage(result.percentage)}</p>
          <div class="actions">
            <ll-button @click=${this.back}>${this.t("exam.back")}</ll-button>
          </div>
        </div>
      </ll-card>
      ${mistakes.length === 0
        ? html`<p>${this.t("exam.noMistake")}</p>`
        : html`<h2>${this.t("exam.mistakes")}</h2>
            ${mistakes.map(
              (question) => html`<ll-card class="mistake">
                <div class="setup">
                  <h3>${contentText(question.prompt, question.prompt_language)}</h3>
                  ${question.context
                    ? html`<p class="muted">
                        ${contentText(question.context, question.context_language)}
                      </p>`
                    : nothing}
                  <p>
                    ${labelled(this.t("quiz.yourAnswer"), this.locale())}
                    ${question.given === null
                      ? this.t("quiz.idk")
                      : contentText(question.given, question.given_language)}
                  </p>
                  <p>
                    ${labelled(this.t("quiz.correctAnswer"), this.locale())}
                    <strong>${contentText(question.correct, question.correct_language)}</strong>
                  </p>
                </div>
              </ll-card>`,
            )}`}`;
  }

  private date(value: string): string {
    return new Intl.DateTimeFormat(this.locale(), {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: this.profile?.timezone,
    }).format(new Date(value));
  }

  private percentage(value: number): string {
    return new Intl.NumberFormat(this.locale(), {
      style: "percent",
      maximumFractionDigits: 0,
    }).format(value / 100);
  }
}

customElements.define("locklearn-exam-view", LockLearnExamView);
