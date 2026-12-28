import { css, html, LitElement, nothing } from "lit";
import { property, query, state } from "lit/decorators.js";

import { languageFallback, translate, type UiLanguage } from "./i18n";
import { ICONS } from "./icons";
import { canAnswerProfile } from "./learn-model";
import {
  blockAt,
  lessonPractice,
  sharePosition,
  validityText,
  type LessonPractice,
} from "./lesson-model";
import "./lesson-section";
import type { LockLearnLessonSection } from "./lesson-section";
import {
  getLessons,
  saveLessonProgress,
  searchLessons,
  startLearnSession,
  startPracticeSession,
  startQuizSession,
  type DashboardResponse,
  type DashboardTrack,
  type HomeAssistantLike,
  type LessonCard,
  type LessonOverview,
  type LessonSearchResult,
  type LessonSection,
  type SessionState,
  type VisibleProfile,
} from "./protocol";
import { scrollToTop } from "./scroll";
import { fillText, sessionStyles, trackLabel, type Translate } from "./session-ui";

const SAVE_AFTER_MS = 1200;
const SEARCH_AFTER_MS = 250;

/** The lessons of a Track: contents, search and reading. Reading never moves a card. */
export class LockLearnLessonView extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistantLike;
  @property({ attribute: false }) profile?: VisibleProfile;
  @property({ attribute: false }) dashboard?: DashboardResponse;

  @state() private trackId = "";
  @state() private overview?: LessonOverview;
  @state() private sectionId = "";
  @state() private section?: LessonSection;
  @state() private query = "";
  @state() private results?: LessonSearchResult[];
  @state() private loading = false;
  @state() private errorMessage = "";
  @query("locklearn-lesson-section") private reader?: LockLearnLessonSection;

  private asked = "";
  private position = 0;
  private savedPosition = 0;
  private saveTimer?: ReturnType<typeof globalThis.setTimeout>;
  private searchTimer?: ReturnType<typeof globalThis.setTimeout>;
  private observer?: IntersectionObserver;

  static styles = [
    sessionStyles,
    css`
      .contents,
      .results {
        display: grid;
        gap: var(--ll-space-1);
        margin: 0;
        padding: 0;
        list-style: none;
      }

      .row {
        display: grid;
        grid-template-columns: minmax(0, 1fr) auto;
        align-items: center;
        gap: 2px var(--ll-space-3);
        width: 100%;
        min-height: 48px;
        padding: var(--ll-space-2) var(--ll-space-3);
        border: 1px solid transparent;
        border-radius: var(--ll-radius-control);
        color: var(--ll-text);
        background: transparent;
        font: inherit;
        text-align: start;
        overflow-wrap: anywhere;
        cursor: pointer;
      }

      .row:hover {
        background: var(--ll-raised);
      }

      .row.last {
        border-color: var(--ll-edge);
      }

      .row.deeper {
        padding-inline-start: var(--ll-space-6, 32px);
      }

      .row .read {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        color: var(--ll-ok);
        font-size: var(--ll-text-small);
      }

      .row .read svg {
        width: 18px;
        height: 18px;
      }

      .row .muted {
        grid-column: 1 / -1;
      }

      .cards {
        margin: 0;
        padding-inline-start: 1.3em;
      }

      .plain {
        padding: 0;
        border: 0;
      }

      .back {
        display: flex;
      }

      .turn {
        justify-content: space-between;
      }
    `,
  ];

  disconnectedCallback(): void {
    this.leaveSection();
    globalThis.clearTimeout(this.searchTimer);
    super.disconnectedCallback();
  }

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
    return (this.dashboard?.tracks ?? []).filter((track) => track.has_lessons === true);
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
  }

  private selectTrack(trackId: string): void {
    this.leaveSection();
    this.trackId = trackId;
    this.asked = "";
    this.overview = undefined;
    this.results = undefined;
    this.query = "";
  }

  private async load(): Promise<void> {
    if (this.hass === undefined || this.profile === undefined || this.trackId === "") return;
    const wanted = this.asked;
    this.errorMessage = "";
    try {
      const overview = await getLessons(this.hass, this.profile.profile_id, this.trackId);
      if (wanted === this.asked) this.overview = overview;
    } catch {
      if (wanted === this.asked) this.errorMessage = this.t("lesson.unavailable");
    }
  }

  // --- reading --------------------------------------------------------------

  private open(sectionId: string): void {
    this.leaveSection();
    this.sectionId = sectionId;
    this.errorMessage = "";
    scrollToTop(this);
  }

  private async close(): Promise<void> {
    await this.leaveSection();
    scrollToTop(this);
    await this.load();
  }

  private leaveSection(): Promise<void> {
    this.observer?.disconnect();
    this.observer = undefined;
    const saved = this.section !== undefined && this.position !== this.savedPosition
      ? this.save(this.section.section_id, this.position)
      : Promise.resolve();
    globalThis.clearTimeout(this.saveTimer);
    this.section = undefined;
    this.sectionId = "";
    return saved;
  }

  private async save(sectionId: string, position: number, read = false): Promise<void> {
    if (this.hass === undefined || !canAnswerProfile(this.profile)) return;
    try {
      await saveLessonProgress(this.hass, this.profile!.profile_id, this.trackId, sectionId, {
        position,
        read,
      });
    } catch {
      // The place is a comfort: reading goes on without it.
    }
  }

  private readonly loaded = (event: CustomEvent<{ section: LessonSection }>): void => {
    const { section } = event.detail;
    if (section.section_id !== this.sectionId) return;
    this.section = section;
    this.position = section.position;
    this.savedPosition = section.position;
    // Opened: this is where to resume, even without scrolling.
    void this.save(section.section_id, section.position);
    const blocks = this.reader?.blockElements ?? [];
    this.reader?.focusTitle();
    if (section.position > 0) blocks[blockAt(section.position, blocks.length)]?.scrollIntoView();
    this.follow(section.section_id, blocks);
  };

  /** Watches the blocks and not the page: Home Assistant decides what scrolls. */
  private follow(sectionId: string, blocks: HTMLElement[]): void {
    if (typeof IntersectionObserver === "undefined" || blocks.length === 0) return;
    const visible = new Set<Element>();
    this.observer?.disconnect();
    this.observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target);
          else visible.delete(entry.target);
        }
        const first = blocks.findIndex((block) => visible.has(block));
        if (first < 0 || sectionId !== this.sectionId) return;
        this.position = sharePosition(first, blocks.length);
        globalThis.clearTimeout(this.saveTimer);
        if (this.position === this.savedPosition) return;
        this.saveTimer = globalThis.setTimeout(() => {
          this.savedPosition = this.position;
          void this.save(sectionId, this.position);
        }, SAVE_AFTER_MS);
      },
      // Under the header of the panel.
      { rootMargin: "-70px 0px 0px 0px" },
    );
    for (const block of blocks) this.observer.observe(block);
  }

  private async goOn(next: string | undefined): Promise<void> {
    const section = this.section;
    if (section === undefined) return;
    this.savedPosition = this.position;
    globalThis.clearTimeout(this.saveTimer);
    // Read to its end: the next visit starts from the top.
    const saved = this.save(section.section_id, 0, true);
    if (next !== undefined) {
      await saved;
      this.open(next);
      return;
    }
    await saved;
    await this.close();
  }

  /** Only these cards, as often as wanted, whatever the reviews planned. */
  private practise(cards: readonly LessonCard[]): Promise<void> {
    return this.openSession((hass, profileId) =>
      startPracticeSession(hass, profileId, this.trackId, cards.map((card) => card.card_key)),
    );
  }

  /** The real thing: it counts, and follows the limits of the day. */
  private study(practice: LessonPractice): Promise<void> {
    return this.openSession((hass, profileId) =>
      practice.mode === "learn"
        ? startLearnSession(hass, profileId, this.trackId, undefined, false, practice.cardKeys)
        : startQuizSession(hass, profileId, this.trackId, undefined, "mixed", undefined, practice.cardKeys),
    );
  }

  private async openSession(
    start: (hass: HomeAssistantLike, profileId: string) => Promise<SessionState>,
  ): Promise<void> {
    if (this.hass === undefined || this.profile === undefined || this.loading) return;
    this.loading = true;
    this.errorMessage = "";
    try {
      const session = await start(this.hass, this.profile.profile_id);
      if (session.question_count === 0) {
        // Another screen would show other cards: stay here and say why.
        this.errorMessage = this.t("lesson.practiseLater");
        return;
      }
      this.dispatchEvent(
        new CustomEvent("locklearn-open-session", {
          detail: { session },
          bubbles: true,
          composed: true,
        }),
      );
    } catch {
      this.errorMessage = this.t("lesson.practiseFailed");
    } finally {
      this.loading = false;
    }
  }

  // --- search ---------------------------------------------------------------

  private readonly type = (event: Event): void => {
    this.query = (event.currentTarget as HTMLInputElement).value;
    globalThis.clearTimeout(this.searchTimer);
    if (this.query.trim() === "") {
      this.results = undefined;
      return;
    }
    this.searchTimer = globalThis.setTimeout(() => void this.search(), SEARCH_AFTER_MS);
  };

  private async search(): Promise<void> {
    if (this.hass === undefined || this.profile === undefined) return;
    const { query, trackId } = this;
    try {
      const results = await searchLessons(this.hass, this.profile.profile_id, trackId, query);
      if (query === this.query && trackId === this.trackId) this.results = results;
    } catch {
      this.errorMessage = this.t("lesson.unavailable");
    }
  }

  // --- screens --------------------------------------------------------------

  protected render() {
    return html`<section class="stack">
      ${this.sectionId === "" ? html`<h1>${this.t("lesson.title")}</h1>` : nothing}
      ${this.errorMessage === ""
        ? nothing
        : html`<div class="error" role="alert">
            <div>${this.errorMessage}</div>
          </div>`}
      ${this.sectionId === "" ? this.renderContents() : this.renderReader()}
    </section>`;
  }

  private renderContents() {
    const tracks = this.tracks();
    if (this.dashboard !== undefined && tracks.length === 0) {
      return html`<ll-card><p>${this.t("lesson.none")}</p></ll-card>`;
    }
    const overview = this.overview;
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
      ${overview === undefined
        ? this.errorMessage === ""
          ? html`<p class="muted">${this.t("lesson.loading")}</p>`
          : html`<div class="actions">
              <ll-button @click=${() => void this.load()}>${this.t("state.retry")}</ll-button>
            </div>`
        : html`${overview.resume === null
            ? nothing
            : html`<ll-card lit>
                <div class="setup">
                  <h2>${this.t("lesson.resume")}</h2>
                  <p lang=${overview.language || nothing}>${overview.resume.title}</p>
                  <div class="actions">
                    <ll-button
                      variant="primary"
                      @click=${() => this.open(overview.resume!.section_id)}
                      >${this.t("lesson.continue")}</ll-button
                    >
                  </div>
                </div>
              </ll-card>`}
          ${overview.lessons.length === 0
            ? nothing
            : html`<label class="field">
                <span>${this.t("lesson.search")}</span>
                <input
                  type="search"
                  maxlength="100"
                  autocomplete="off"
                  .value=${this.query}
                  @input=${this.type}
                />
              </label>`}
          ${this.results === undefined
            ? overview.lessons.map((lesson) => this.renderLesson(overview, lesson))
            : this.renderResults(overview, this.results)}
          ${this.renderEnded(overview)}`}`;
  }

  private renderLesson(overview: LessonOverview, lesson: LessonOverview["lessons"][number]) {
    const period = validityText(lesson.validity, this.locale(), this.t);
    const top = Math.min(...lesson.sections.map((section) => section.level));
    return html`<ll-card>
      <div class="setup">
        <h2 lang=${overview.language || nothing}>${lesson.title}</h2>
        ${period === "" ? nothing : html`<p class="muted">${period}</p>`}
        <ul class="contents">
          ${lesson.sections.map(
            (section) => html`<li>
              <button
                class="row ${section.level > top ? "deeper" : ""} ${overview.resume?.section_id ===
                section.section_id
                  ? "last"
                  : ""}"
                @click=${() => this.open(section.section_id)}
              >
                <span lang=${overview.language || nothing}>${section.title}</span>
                ${section.read
                  ? html`<span class="read">${ICONS.check}${this.t("lesson.read")}</span>`
                  : nothing}
              </button>
            </li>`,
          )}
        </ul>
      </div>
    </ll-card>`;
  }

  private renderResults(overview: LessonOverview, results: LessonSearchResult[]) {
    return html`<ll-card>
      <div class="setup">
        <p class="muted" role="status">
          ${results.length === 0
            ? this.t("lesson.noResult")
            : this.t(results.length === 1 ? "lesson.oneResult" : "lesson.results", {
                n: results.length,
              })}
        </p>
        <ul class="results">
          ${results.map(
            (item) => html`<li>
              <button
                class="row"
                lang=${overview.language || nothing}
                @click=${() => this.open(item.section_id)}
              >
                <strong>${item.title}</strong>
                <span class="muted">${item.snippet}</span>
              </button>
            </li>`,
          )}
        </ul>
      </div>
    </ll-card>`;
  }

  /** What is no longer asked, so that nobody looks for it. Its progress is kept. */
  private renderEnded(overview: LessonOverview) {
    if (overview.ended.length === 0) return nothing;
    return html`<ll-card>
      <details class="plain">
        <summary>${this.t("lesson.ended")}</summary>
        <div class="details-body">
          <p class="muted">${this.t("lesson.endedBody")}</p>
          <ul class="cards">
            ${overview.ended.map(
              (item) => html`<li>
                <span lang=${overview.language || nothing}>${item.title}</span>
                <div class="muted">
                  ${validityText(item.validity, this.locale(), this.t)}
                  ${item.replacement === null
                    ? nothing
                    : html`<div>${this.t("lesson.replacedBy", { title: item.replacement })}</div>`}
                </div>
              </li>`,
            )}
          </ul>
        </div>
      </details>
    </ll-card>`;
  }

  private renderReader() {
    const section = this.section;
    return html`<div class="back">
        <ll-button variant="quiet" @click=${() => void this.close()}
          >‹ ${this.t("lesson.contents")}</ll-button
        >
      </div>
      <ll-card>
        <locklearn-lesson-section
          .hass=${this.hass}
          .profileId=${this.profile?.profile_id ?? ""}
          .trackId=${this.trackId}
          .sectionId=${this.sectionId}
          .language=${this.locale()}
          @ll-lesson-loaded=${this.loaded}
        ></locklearn-lesson-section>
      </ll-card>
      ${section === undefined ? nothing : html`${this.renderCards(section)}${this.renderTurn(section)}`}`;
  }

  private renderCards(section: LessonSection) {
    const own = section.cards.length > 0;
    const cards = own ? section.cards : (section.lesson_cards ?? []);
    if (cards.length === 0) return nothing;
    const titles = [...new Set(cards.map((card) => card.title))];
    const planned = own ? lessonPractice(cards) : undefined;
    return html`<ll-card>
      <div class="setup">
        <h2>${this.t(own ? "lesson.cards" : "lesson.lessonCards")}</h2>
        ${own
          ? html`<ul class="cards" lang=${section.language || nothing}>
              ${titles.map((title) => html`<li>${title}</li>`)}
            </ul>`
          : html`<p>${this.t("lesson.lessonCardsBody", { n: titles.length })}</p>`}
        ${!canAnswerProfile(this.profile)
          ? nothing
          : html`<div class="actions">
                <ll-button @click=${() => void this.practise(cards)} ?disabled=${this.loading}
                  >${this.t("lesson.practise")}</ll-button
                >
                ${planned === undefined
                  ? nothing
                  : html`<ll-button
                      variant="quiet"
                      @click=${() => void this.study(planned)}
                      ?disabled=${this.loading}
                      >${this.t(
                        planned.mode === "learn" ? "lesson.studyCards" : "lesson.reviewCards",
                      )}</ll-button
                    >`}
              </div>
              <p class="muted">
                ${this.t(planned === undefined ? "lesson.practiseHelp" : "lesson.practiseHelpBoth")}
              </p>`}
      </div>
    </ll-card>`;
  }

  private renderTurn(section: LessonSection) {
    const { previous, next } = section;
    return html`<nav class="actions turn" aria-label=${this.t("lesson.turn")}>
      ${previous === null
        ? html`<span></span>`
        : html`<ll-button variant="quiet" @click=${() => this.open(previous.section_id)}
            >${this.t("lesson.previous")}</ll-button
          >`}
      <ll-button variant="primary" @click=${() => void this.goOn(next?.section_id)}
        >${next === null
          ? this.t("lesson.finish")
          : this.t("lesson.next", { title: next.title })}</ll-button
      >
    </nav>`;
  }
}

if (
  globalThis.customElements !== undefined &&
  customElements.get("locklearn-lesson-view") === undefined
) {
  customElements.define("locklearn-lesson-view", LockLearnLessonView);
}

declare global {
  interface HTMLElementTagNameMap {
    "locklearn-lesson-view": LockLearnLessonView;
  }
}
