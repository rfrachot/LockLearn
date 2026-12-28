import { css, html, LitElement, nothing } from "lit";
import { property, state } from "lit/decorators.js";

import "./case-desk";
import type { CaseDeskActions } from "./case-desk";
import { DraftKeeper, isStale, type SaveStatus } from "./case-drafts";
import {
  emptyQuestions,
  firstQuestion,
  formatPoints,
  type CaseCorrectionMode,
  type CaseList,
  type CaseReply,
  type CaseState,
  type CaseSummary,
} from "./case-model";
import { languageFallback, translate, type UiLanguage } from "./i18n";
import { canAnswerProfile } from "./learn-model";
import { validityText } from "./lesson-model";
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
  @state() private saving: SaveStatus = "";
  @state() private confirming = "";
  @state() private loading = false;
  @state() private errorMessage = "";

  private asked = "";
  private drafts?: DraftKeeper;

  static styles = [
    sessionStyles,
    css`
      :host([working]) {
        max-width: 1180px;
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
    void this.drafts?.flush();
    super.disconnectedCallback();
  }

  /** The tab may never come back: save what is typed at once. */
  private readonly hidden_ = (): void => {
    if (document.visibilityState === "hidden") void this.drafts?.flush();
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
    void this.drafts?.flush();
    this.leave();
    this.trackId = trackId;
    this.asked = "";
    this.list = undefined;
  }

  private leave(): void {
    this.case = undefined;
    this.drafts = undefined;
    this.unread = {};
    this.saving = "";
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
      if (isStale(error)) await this.changedElsewhere();
      else {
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
    this.drafts = this.keeper(found.attempt_id);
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
      this.drafts?.forget(question.key);
    }
    this.case = reply.case;
    this.unread = reply.unrecognized;
  }

  private async close(): Promise<void> {
    await this.drafts?.flush();
    this.leave();
    this.errorMessage = "";
    scrollToTop(this);
    await this.load();
  }

  private go(key: string): void {
    void this.drafts?.flush();
    this.shown = key;
    this.confirming = "";
    this.errorMessage = "";
    void this.updateComplete.then(() =>
      this.renderRoot.querySelector("locklearn-case-desk")?.reveal(),
    );
  }

  // --- answers --------------------------------------------------------------

  private keeper(attemptId: string): DraftKeeper {
    const keeper: DraftKeeper = new DraftKeeper(
      (key, answers) => saveCaseDraft(this.hass!, attemptId, key, answers),
      () => {
        if (keeper === this.drafts) this.saving = keeper.status;
      },
      () => {
        if (keeper === this.drafts) void this.changedElsewhere();
      },
    );
    return keeper;
  }

  private async changedElsewhere(): Promise<void> {
    await this.refresh();
    this.errorMessage = this.t("case.changed");
  }

  private actions(open: CaseState): CaseDeskActions {
    const { hass } = this;
    return {
      go: (key) => this.go(key),
      answer: (key, answers) =>
        void this.run(async () => {
          await this.drafts?.before(key);
          this.accept(await answerCase(hass!, open.attempt_id, key, answers, this.locale()));
        }),
      hint: (key) =>
        void this.run(async () => {
          await this.drafts?.flush();
          this.accept({
            case: await revealCaseHint(hass!, open.attempt_id, key),
            unrecognized: this.unread,
          });
        }),
      reference: (fieldId) => getCaseReference(hass!, open.attempt_id, fieldId),
    };
  }

  private finish(open: CaseState): Promise<void> {
    return this.run(async () => {
      if ((await this.drafts?.flush()) === false) throw new Error("not saved");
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
    return html`<section class="stack">
        ${this.case === undefined ? html`<h1>${this.t("case.title")}</h1>` : nothing}
        ${this.errorMessage === ""
          ? nothing
          : html`<div class="error" role="alert"><div>${this.errorMessage}</div></div>`}
        ${this.case === undefined ? this.renderList() : this.renderCase(this.case)}
    </section>`;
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
    const last = open.questions.at(-1)?.key === this.shown;
    return html`<locklearn-case-desk
      .hass=${this.hass}
      .case=${open}
      .question=${this.shown}
      .drafts=${this.drafts}
      .actions=${this.actions(open)}
      .unread=${this.unread}
      .saving=${this.saving}
      .busy=${this.loading}
      .mayAnswer=${canAnswerProfile(this.profile)}
      .language=${this.locale()}
    >
      <ll-button slot="head" variant="quiet" @click=${() => void this.close()}
        >‹ ${this.t("case.title")}</ll-button
      >
      ${open.status === "finished" ? this.renderTotal(open) : nothing}
      ${this.confirming === "finish" ? this.renderFinish(open) : nothing}
      ${open.status === "open" &&
      open.correction === "end" &&
      canAnswerProfile(this.profile) &&
      this.confirming !== "finish"
        ? html`<ll-button
            slot="end"
            variant=${last ? "primary" : "quiet"}
            ?disabled=${this.loading}
            @click=${() => (this.confirming = "finish")}
            >${this.t("case.finish")}</ll-button
          >`
        : nothing}
    </locklearn-case-desk>`;
  }

  private renderTotal(open: CaseState) {
    return html`<ll-card slot="total" lit>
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

  private renderFinish(open: CaseState) {
    const empty = emptyQuestions(open, this.drafts?.typed ?? {});
    return html`<div slot="notice" class="notice" role="alert">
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
