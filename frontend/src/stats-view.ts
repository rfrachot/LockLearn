import { LitElement, css, html, nothing, type TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";

import "./bar-chart";
import "./design-system";
import { interfaceLanguage, translate, type TranslationKey, type UiLanguage } from "./i18n";
import {
  createCardAnnotation,
  getStats,
  listDifficulties,
  listTracks,
  reactivateLeech,
  startLeechSession,
  updateCardAnnotation,
  type CardText,
  type ConfusionRecord,
  type DifficultyRecord,
  type HomeAssistantLike,
  type StatsResponse,
  type TrackRecord,
  type VisibleProfile,
} from "./protocol";
import { contentText, fillText, sessionStyles } from "./session-ui";
import {
  ACTIVITY_DAYS,
  CARD_STATES,
  FEW_RECALLS,
  activityDays,
  canManageDifficulties,
  difficultTracks,
  formatDay,
  formatPercent,
  recentDaily,
  totalCards,
  type CardState,
} from "./stats-model";

const STATE_LABELS: Record<CardState, TranslationKey> = {
  new: "stats.stateNew",
  learning: "stats.stateLearning",
  review: "stats.stateReview",
  relearning: "stats.stateRelearning",
  leech: "stats.stateLeech",
};

/** Long lists start short; the rest is one press away. */
const SHORT_LIST = 5;

export class LockLearnStatsView extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistantLike;
  @property({ attribute: false }) profile?: VisibleProfile;

  @state() private stats?: StatsResponse;
  @state() private difficulties: DifficultyRecord[] = [];
  /** The Track chosen for every screen; empty for all. */
  @property() course = "";

  @state() private tracks: TrackRecord[] = [];
  @state() private selectedTrackId = "";
  @state() private loading = false;
  @state() private errorMessage = "";
  @state() private notice = "";
  @state() private mnemonicEdits: Record<string, string> = {};
  @state() private busy = false;
  @state() private allDifficulties = false;
  @state() private allConfusions = false;
  private loadGeneration = 0;

  static styles = [
    sessionStyles,
    css`
      header {
        display: flex;
        flex-wrap: wrap;
        align-items: end;
        justify-content: space-between;
        gap: var(--ll-space-3);
      }
      header .field {
        flex: 0 1 280px;
      }
      ll-card > * + * {
        margin-top: var(--ll-space-3);
      }
      h2 {
        font-size: var(--ll-text-lead);
      }
      .due {
        display: grid;
        grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
        gap: var(--ll-space-5);
      }
      .figure {
        font: 700 3.5rem / 1 var(--ll-font-ui);
      }
      .figure + h2 {
        margin-top: var(--ll-space-2);
      }
      .due .muted,
      .proof .muted {
        margin-top: var(--ll-space-2);
      }
      .activity {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: var(--ll-space-5);
      }
      .chart-title {
        margin-bottom: var(--ll-space-2);
      }
      .states {
        display: flex;
        gap: 2px;
        height: 20px;
      }
      .states i {
        flex: var(--share) 1 0;
        min-width: 4px;
        border-radius: 2px;
        background: var(--state);
      }
      .states i:first-child {
        border-start-start-radius: 4px;
        border-end-start-radius: 4px;
      }
      .states i:last-child {
        border-start-end-radius: 4px;
        border-end-end-radius: 4px;
      }
      .legend,
      .rows {
        margin: 0;
        padding: 0;
        list-style: none;
      }
      ll-card > .legend {
        margin-top: var(--ll-space-3);
      }
      .more {
        margin-inline-start: calc(-1 * var(--ll-space-3));
      }
      .legend {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
        gap: var(--ll-space-2) var(--ll-space-5);
      }
      .legend li {
        display: flex;
        align-items: center;
        gap: var(--ll-space-2);
      }
      .legend i {
        flex: none;
        width: 12px;
        height: 12px;
        border-radius: 3px;
        background: var(--state);
      }
      .legend b {
        margin-inline-start: auto;
        font-variant-numeric: tabular-nums;
      }
      .rows > li {
        padding-block: var(--ll-space-3);
      }
      .rows > li + li {
        border-top: 1px solid var(--ll-line);
      }
      .pair {
        display: flex;
        flex-wrap: wrap;
        align-items: baseline;
        gap: 2px var(--ll-space-3);
        overflow-wrap: anywhere;
      }
      .pair .word,
      .pair .word .content-block {
        font-size: 1.5rem;
        font-weight: 700;
        line-height: 1.3;
      }
      .rows details {
        margin-top: var(--ll-space-2);
        padding-top: 0;
        border-top: 0;
      }
      .table-wrap {
        overflow-x: auto;
      }
      table {
        width: 100%;
        border-collapse: collapse;
        font-size: var(--ll-text-small);
        font-variant-numeric: tabular-nums;
      }
      th,
      td {
        padding: 8px;
        border-bottom: 1px solid var(--ll-line);
        text-align: end;
      }
      th:first-child,
      td:first-child {
        text-align: start;
        white-space: nowrap;
      }
      @media (max-width: 600px) {
        header .field {
          flex-basis: 100%;
        }
        .due,
        .activity {
          grid-template-columns: minmax(0, 1fr);
        }
      }
    `,
  ];

  protected willUpdate(changed: Map<PropertyKey, unknown>): void {
    if (changed.has("course")) this.selectedTrackId = this.course;
    if (!changed.has("profile")) return;
    const previous = changed.get("profile") as VisibleProfile | undefined;
    if (previous?.profile_id === this.profile?.profile_id) return;
    // Nothing of a Profile, least of all its private notes, may stay for the next one.
    this.stats = undefined;
    this.difficulties = [];
    this.tracks = [];
    this.selectedTrackId = this.course;
    this.mnemonicEdits = {};
    this.errorMessage = "";
    this.notice = "";
    this.allDifficulties = false;
    this.allConfusions = false;
  }

  protected updated(changed: Map<PropertyKey, unknown>): void {
    // Home Assistant replaces `hass` at every state change: only its arrival matters.
    const connected = changed.has("hass") && changed.get("hass") === undefined;
    if (connected || changed.has("profile") || changed.has("course")) void this.load();
  }

  private locale(): UiLanguage {
    return interfaceLanguage(this.hass);
  }

  private readonly t = (
    key: TranslationKey,
    values: Record<string, string | number> = {},
  ): string => fillText(translate(this.locale(), key), values);

  /** French uses the singular for zero too. */
  private count(one: TranslationKey, many: TranslationKey, n: number): string {
    const singular = new Intl.PluralRules(this.locale()).select(n) === "one";
    return this.t(singular ? one : many, { n: this.number(n) });
  }

  private number(value: number): string {
    return new Intl.NumberFormat(this.locale()).format(value);
  }

  private async load(): Promise<void> {
    const generation = ++this.loadGeneration;
    if (this.hass === undefined || this.profile === undefined) {
      this.loading = false;
      return;
    }
    const hass = this.hass;
    const profileId = this.profile.profile_id;
    this.loading = true;
    this.errorMessage = "";
    try {
      const tracks = (await listTracks(hass, profileId)).filter(
        (track) => track.status === "active",
      );
      if (generation !== this.loadGeneration) return;
      const selected = tracks.some((track) => track.track_id === this.selectedTrackId)
        ? this.selectedTrackId
        : "";
      const [stats, difficulties] = await Promise.all([
        getStats(hass, profileId, selected || null),
        listDifficulties(hass, profileId, selected || null),
      ]);
      if (generation !== this.loadGeneration) return;
      this.tracks = tracks;
      this.selectedTrackId = selected;
      this.stats = stats;
      this.difficulties = difficulties;
      const edits = { ...this.mnemonicEdits };
      for (const item of difficulties) {
        edits[item.card_key] ??= item.annotations[0]?.note ?? "";
      }
      this.mnemonicEdits = edits;
    } catch (error) {
      if (generation !== this.loadGeneration) return;
      // The old figures may belong to another Track: do not leave them on screen.
      this.stats = undefined;
      this.errorMessage = error instanceof Error ? error.message : String(error);
    } finally {
      if (generation === this.loadGeneration) this.loading = false;
    }
  }

  private async selectTrack(event: Event): Promise<void> {
    this.selectedTrackId = (event.currentTarget as HTMLSelectElement).value;
    this.allDifficulties = false;
    this.allConfusions = false;
    await this.load();
  }

  /** One change at a time, for people allowed to change this Profile. */
  private async act(
    action: (hass: HomeAssistantLike, profileId: string) => Promise<void>,
  ): Promise<void> {
    if (this.busy || this.hass === undefined || !canManageDifficulties(this.profile)) return;
    this.busy = true;
    this.errorMessage = "";
    this.notice = "";
    try {
      await action(this.hass, this.profile!.profile_id);
    } catch (error) {
      this.errorMessage = error instanceof Error ? error.message : String(error);
    } finally {
      this.busy = false;
    }
  }

  private saveMnemonic(item: DifficultyRecord): Promise<void> {
    const note = (this.mnemonicEdits[item.card_key] ?? "").trim();
    if (!note) return Promise.resolve();
    return this.act(async (hass, profileId) => {
      const existing = item.annotations[0];
      if (existing === undefined) {
        await createCardAnnotation(hass, profileId, item.card_key, note);
      } else {
        await updateCardAnnotation(hass, profileId, existing.annotation_id, note);
      }
      this.notice = this.t("stats.mnemonicSaved");
      await this.load();
    });
  }

  private startTargetedSession(item: DifficultyRecord): Promise<void> {
    return this.act(async (hass, profileId) => {
      const session = await startLeechSession(
        hass,
        profileId,
        item.track_id,
        item.targeted_session_settings.requested_cards,
      );
      this.dispatchEvent(
        new CustomEvent("locklearn-open-session", {
          detail: { session },
          bubbles: true,
          composed: true,
        }),
      );
    });
  }

  private reactivate(item: DifficultyRecord): Promise<void> {
    if (!(globalThis.confirm?.(this.t("stats.reactivateConfirm")) ?? true)) {
      return Promise.resolve();
    }
    return this.act(async (hass, profileId) => {
      await reactivateLeech(hass, profileId, item.track_id, item.card_key);
      this.notice = this.t("stats.reactivated");
      await this.load();
    });
  }

  protected render() {
    if (this.profile === undefined) return nothing;
    return html`
      <section class="stack" aria-busy=${this.loading ? "true" : "false"}>
        <header>
          <h1>${this.t("stats.title")}</h1>
          ${this.tracks.length < 2 || this.course !== ""
            ? nothing
            : html`<label class="field">
                <span>${this.t("stats.track")}</span>
                <select @change=${this.selectTrack}>
                  <option value="" ?selected=${this.selectedTrackId === ""}>
                    ${this.t("stats.allTracks")}
                  </option>
                  ${this.tracks.map(
                    (track) => html`<option
                      value=${track.track_id}
                      ?selected=${track.track_id === this.selectedTrackId}
                    >
                      ${track.name}
                    </option>`,
                  )}
                </select>
              </label>`}
        </header>

        ${this.errorMessage
          ? html`<div class="error" role="alert">
              ${this.errorMessage}
              <ll-button variant="quiet" @click=${() => void this.load()}
                >${this.t("state.retry")}</ll-button
              >
            </div>`
          : nothing}
        ${this.notice
          ? html`<div class="notice" role="status" aria-live="polite">${this.notice}</div>`
          : nothing}
        ${this.stats !== undefined
          ? this.renderStats(this.stats)
          : this.loading
            ? html`<p role="status">${this.t("stats.loading")}</p>`
            : nothing}
      </section>
    `;
  }

  private renderStats(stats: StatsResponse) {
    return html`
      ${this.renderDue(stats)} ${this.renderAccuracy(stats)} ${this.renderStates(stats)}
      ${this.renderActivity(stats)} ${this.renderDifficulties()} ${this.renderConfusions(stats)}
      ${this.renderDetails(stats)}
    `;
  }

  private renderDue(stats: StatsResponse) {
    const streak = stats.streak.days;
    return html`<ll-card>
      <div class="due">
        <div>
          <p class="figure">${this.number(stats.due_today)}</p>
          <h2>${this.t("stats.dueToday")}</h2>
          ${streak > 0
            ? html`<p class="muted">${this.count("home.streakOne", "home.streak", streak)}</p>`
            : nothing}
        </div>
        <div>
          <p class="muted chart-title">${this.t("stats.forecast")}</p>
          ${stats.due_forecast.every((day) => day.cards === 0)
            ? html`<p>${this.t("stats.forecastNone")}</p>`
            : html`<ll-bars
                .label=${this.t("stats.forecast")}
                .bars=${stats.due_forecast.map((day) => ({
                  tick: formatDay(day.local_date, this.locale(), { weekday: "short" }),
                  description: this.dayText(
                    day.local_date,
                    this.count("stats.cardOne", "stats.cardMany", day.cards),
                  ),
                  value: day.cards,
                  text: this.number(day.cards),
                }))}
              ></ll-bars>`}
        </div>
      </div>
      <p class="muted">${this.t("stats.forecastExplain")}</p>
    </ll-card>`;
  }

  private dayText(localDate: string, value: string): string {
    const day = formatDay(localDate, this.locale(), {
      weekday: "long",
      day: "numeric",
      month: "long",
    });
    return this.t("stats.dayValue", { day, value });
  }

  private renderAccuracy(stats: StatsResponse) {
    const { correct, partial = 0, total, accuracy } = stats.recent_verified_accuracy;
    if (total === 0) {
      return html`<ll-card>
        <h2>${this.t("stats.verifiedAccuracy")}</h2>
        <p>${this.t("stats.noRecall")}</p>
        <p class="muted">${this.t("stats.exposureExplain")}</p>
      </ll-card>`;
    }
    const sentence = this.t(total === 1 ? "stats.recallsOne" : "stats.recalls", {
      correct,
      total,
    });
    return html`<ll-card>
      <div class="proof">
        <p class="figure">${formatPercent(accuracy, this.locale())}</p>
        <h2>${this.t("stats.verifiedAccuracy")}</h2>
        <p class="muted">${sentence}</p>
        ${partial === 0
          ? nothing
          : html`<p class="muted">${this.t("stats.partly", { n: partial })}</p>`}
      </div>
      <ll-progress .value=${correct} .max=${total} .label=${sentence}></ll-progress>
      ${total < FEW_RECALLS
        ? html`<p class="muted">${this.t("stats.fewRecalls")}</p>`
        : nothing}
      <p class="muted">${this.t("stats.exposureExplain")}</p>
    </ll-card>`;
  }

  private renderStates(stats: StatsResponse) {
    const total = totalCards(stats.states);
    if (total === 0) {
      return html`<ll-card>
        <h2>${this.t("stats.states")}</h2>
        <p class="muted">${this.t("stats.noCards")}</p>
      </ll-card>`;
    }
    return html`<ll-card>
      <h2>${this.count("stats.statesOne", "stats.statesMany", total)}</h2>
      <div class="states" aria-hidden="true">
        ${CARD_STATES.filter((name) => stats.states[name] > 0).map(
          (name) =>
            html`<i style="--share: ${stats.states[name]}; --state: var(--ll-srs-${name})"></i>`,
        )}
      </div>
      <ul class="legend">
        ${CARD_STATES.map(
          (name) => html`<li>
            <i style="--state: var(--ll-srs-${name})" aria-hidden="true"></i>
            <span>${this.t(STATE_LABELS[name])}</span>
            <b>${this.number(stats.states[name])}</b>
          </li>`,
        )}
      </ul>
      <details>
        <summary>${this.t("stats.statesHelpTitle")}</summary>
        <p class="muted">${this.t("stats.statesHelp")}</p>
      </details>
    </ll-card>`;
  }

  private renderActivity(stats: StatsResponse) {
    const days = activityDays(stats.daily, stats.local_date);
    const active = days.some((day) => day.exposures > 0 || day.verified > 0);
    const daily = recentDaily(stats.daily);
    const chart = (
      title: TranslationKey,
      total: number,
      value: (day: (typeof days)[number]) => number,
    ) => html`<div>
      <h3>${this.t(title)}</h3>
      <p class="muted chart-title">${this.t("stats.total", { n: this.number(total) })}</p>
      <ll-bars
        .label=${this.t(title)}
        .main=${days.length - 1}
        .bars=${days.map((day) => ({
          tick: formatDay(day.localDate, "en", { day: "numeric" }),
          description: this.dayText(day.localDate, this.number(value(day))),
          value: value(day),
          text: this.number(value(day)),
        }))}
      ></ll-bars>
    </div>`;
    const verified = days.reduce((sum, day) => sum + day.verified, 0);
    const exposures = days.reduce((sum, day) => sum + day.exposures, 0);
    return html`<ll-card>
      <h2>${this.t("stats.recentActivity", { n: ACTIVITY_DAYS })}</h2>
      ${active
        ? html`<div class="activity">
            ${chart("stats.verifiedRetrievals", verified, (day) => day.verified)}
            ${chart("stats.exposures", exposures, (day) => day.exposures)}
          </div>`
        : html`<p class="muted">${this.t("stats.noActivity")}</p>`}
      ${daily.length === 0
        ? nothing
        : html`<details>
            <summary>${this.t("stats.dailyTable")}</summary>
            <div class="table-wrap" tabindex="0" role="region" aria-label=${this.t("stats.dailyTable")}>
              <table>
                <thead>
                  <tr>
                    <th scope="col">${this.t("stats.date")}</th>
                    <th scope="col">${this.t("stats.verifiedRetrievals")}</th>
                    <th scope="col">${this.t("stats.correct")}</th>
                    <th scope="col">${this.t("stats.wrong")}</th>
                    <th scope="col">${this.t("stats.exposures")}</th>
                    <th scope="col">${this.t("stats.new")}</th>
                    <th scope="col">${this.t("stats.reviewed")}</th>
                    <th scope="col">${this.t("stats.relearning")}</th>
                  </tr>
                </thead>
                <tbody>
                  ${daily.map(
                    (row) => html`<tr>
                      <td>
                        ${formatDay(row.local_date, this.locale(), {
                          day: "numeric",
                          month: "short",
                        })}
                      </td>
                      <td>${row.verified_retrievals}</td>
                      <td>${row.verified_correct}</td>
                      <td>${row.verified_wrong}</td>
                      <td>${row.learning_exposures}</td>
                      <td>${row.new_cards}</td>
                      <td>${row.reviewed_cards}</td>
                      <td>${row.relearning_cards}</td>
                    </tr>`,
                  )}
                </tbody>
              </table>
            </div>
          </details>`}
    </ll-card>`;
  }

  private word(text: CardText | null): TemplateResult {
    return text === null
      ? html`<span class="muted">${this.t("stats.removedText")}</span>`
      : contentText(text.text, text.language);
  }

  private renderDifficulties() {
    const items = this.difficulties;
    const shown = this.allDifficulties ? items : items.slice(0, SHORT_LIST);
    const manage = canManageDifficulties(this.profile);
    const tracks = difficultTracks(items);
    const trackName = (id: string) =>
      this.tracks.find((track) => track.track_id === id)?.name ?? "";
    return html`<ll-card>
      <h2>${this.t("stats.difficulties")}</h2>
      ${items.length === 0
        ? html`<p class="muted">${this.t("stats.noDifficulties")}</p>`
        : html`
            ${manage
              ? html`<div class="actions">
                  ${tracks.map(
                    (item) => html`<ll-button
                      ?disabled=${this.busy}
                      @click=${() => void this.startTargetedSession(item)}
                      >${tracks.length === 1
                        ? this.t("stats.targetedSession")
                        : this.t("stats.targetedSessionTrack", {
                            track: trackName(item.track_id),
                          })}</ll-button
                    >`,
                  )}
                </div>`
              : html`<p class="muted">${this.t("stats.readOnlyDifficulty")}</p>`}
            <ul class="rows">
              ${shown.map((item) => this.renderDifficulty(item, manage))}
            </ul>
            ${this.renderMore(items.length - shown.length, () => (this.allDifficulties = true))}
          `}
    </ll-card>`;
  }

  private renderMore(hidden: number, show: () => void) {
    if (hidden <= 0) return nothing;
    return html`<ll-button class="more" variant="quiet" @click=${show}
      >${this.t("stats.showMore", { n: hidden })}</ll-button
    >`;
  }

  private renderDifficulty(item: DifficultyRecord, manage: boolean) {
    const note = item.annotations[0]?.note;
    return html`<li>
      <p class="pair">
        <span class="word">${this.word(item.prompt)}</span>
        ${item.answer === null ? nothing : this.word(item.answer)}
      </p>
      <p class="muted">
        ${this.count("stats.missedOne", "stats.missedMany", item.verified_wrong_count)} ·
        ${this.count("stats.foundOne", "stats.foundMany", item.verified_correct_count)}
      </p>
      ${note ? html`<p>${note}</p>` : nothing}
      ${manage
        ? html`<details>
            <summary>${this.t("stats.cardOptions")}</summary>
            <div class="details-body">
              <label class="field">
                <span>${this.t("stats.personalMnemonic")}</span>
                <textarea
                  .value=${this.mnemonicEdits[item.card_key] ?? ""}
                  @input=${(event: Event) => {
                    this.mnemonicEdits = {
                      ...this.mnemonicEdits,
                      [item.card_key]: (event.currentTarget as HTMLTextAreaElement).value,
                    };
                  }}
                ></textarea>
              </label>
              <div class="actions">
                <ll-button
                  ?disabled=${this.busy}
                  @click=${() => void this.saveMnemonic(item)}
                  >${this.t(note ? "stats.updateMnemonic" : "stats.createMnemonic")}</ll-button
                >
                <ll-button
                  variant="quiet"
                  ?disabled=${this.busy}
                  @click=${() => void this.reactivate(item)}
                  >${this.t("stats.reactivate")}</ll-button
                >
              </div>
            </div>
          </details>`
        : nothing}
    </li>`;
  }

  private renderConfusions(stats: StatsResponse) {
    if (stats.confusions.length === 0) return nothing;
    const shown = this.allConfusions ? stats.confusions : stats.confusions.slice(0, SHORT_LIST);
    const text = (value: string | null, language: string | null) =>
      this.word(value === null ? null : { text: value, language });
    return html`<ll-card>
      <h2>${this.t("stats.confusions")}</h2>
      <ul class="rows">
        ${shown.map(
          (item: ConfusionRecord) => html`<li>
            <p class="pair">
              <span class="word">${text(item.expected_text, item.expected_language)}</span>
              <span class="muted">${this.t("stats.confusedWith")}</span>
              <span class="word">${text(item.chosen_text, item.chosen_language)}</span>
            </p>
            <p class="muted">${this.count("stats.timesOne", "stats.timesMany", item.count)}</p>
          </li>`,
        )}
      </ul>
      ${this.renderMore(
        stats.confusions.length - shown.length,
        () => (this.allConfusions = true),
      )}
    </ll-card>`;
  }

  /** Secondary figures: folded, and never above the verified evidence. */
  private renderDetails(stats: StatsResponse) {
    const calibration = stats.calibration;
    const latest = stats.latest_verified_retention;
    const row = (key: TranslationKey, value: string | number) =>
      html`<dt>${this.t(key)}</dt>
        <dd>${value}</dd>`;
    return html`<details>
      <summary>${this.t("stats.moreFigures")}</summary>
      <div class="details-body">
        <h3>${this.t("stats.calibration")}</h3>
        <p class="muted">${this.t("stats.calibrationExplain")}</p>
        <dl>
          ${row("stats.declaredKnown", calibration.declared_known_cards)}
          ${row("stats.verifiedLater", calibration.later_verified_cards)}
          ${row("stats.verifiedCorrectLater", calibration.later_verified_correct)}
          ${row("stats.verifiedWrongLater", calibration.later_verified_wrong)}
          ${row("stats.awaitingVerification", calibration.awaiting_verified_followup)}
          ${row(
            "stats.calibrationAccuracy",
            formatPercent(calibration.later_verified_accuracy, this.locale()),
          )}
        </dl>
        <h3>${this.t("stats.mastery")}</h3>
        <p class="muted">${this.t("stats.masteryExplain")}</p>
        <dl>
          ${row("stats.mastery", formatPercent(stats.mastery.value, this.locale()))}
          ${latest === null
            ? nothing
            : row(
                "stats.latestRetention",
                this.t(latest.retained ? "stats.retained" : "stats.notRetained"),
              )}
        </dl>
      </div>
    </details>`;
  }
}

if (
  globalThis.customElements !== undefined &&
  customElements.get("locklearn-stats-view") === undefined
) {
  customElements.define("locklearn-stats-view", LockLearnStatsView);
}

declare global {
  interface HTMLElementTagNameMap {
    "locklearn-stats-view": LockLearnStatsView;
  }
}
