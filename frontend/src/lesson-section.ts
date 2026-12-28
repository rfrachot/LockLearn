import { css, html, LitElement, nothing } from "lit";
import { property, state } from "lit/decorators.js";

import { courseBlockStyles, renderBlocks } from "./course-blocks";
import { languageFallback, translate, type UiLanguage } from "./i18n";
import { validityText } from "./lesson-model";
import {
  getLessonSection,
  getLessonsForItem,
  type HomeAssistantLike,
  type LessonSection,
  type LessonSectionLink,
} from "./protocol";
import { fillText, sessionStyles, type Translate } from "./session-ui";

/**
 * One section of a lesson. It tells `ll-lesson-loaded` with the section, for the
 * screen around it: neighbours, cards and the place to come back to.
 */
export class LockLearnLessonSection extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistantLike;
  @property() profileId = "";
  @property() trackId = "";
  @property() sectionId = "";
  @property() language: UiLanguage = "en";
  /** The sheet around it already shows the title. */
  @property({ type: Boolean }) untitled = false;

  @state() private section?: LessonSection;
  @state() private errorMessage = "";

  static styles = [
    sessionStyles,
    courseBlockStyles,
    css`
      :host {
        max-width: none;
        margin-inline: 0;
      }

      .course > * {
        scroll-margin-block-start: 76px;
      }

      .course > h2 {
        margin-block-start: var(--ll-space-4);
      }

      h2:focus {
        outline: none;
      }

      .course {
        gap: var(--ll-space-4);
      }
    `,
  ];

  private readonly t: Translate = (key, values) =>
    fillText(translate(this.language, key), values);

  /** The blocks on the page, to remember the first one that is visible. */
  get blockElements(): HTMLElement[] {
    return [...this.renderRoot.querySelectorAll<HTMLElement>(".course > *")];
  }

  focusTitle(): void {
    this.renderRoot
      .querySelector<HTMLElement>("h2[tabindex]")
      ?.focus({ preventScroll: true });
  }

  protected willUpdate(changed: Map<PropertyKey, unknown>): void {
    if (["sectionId", "trackId", "profileId"].some((name) => changed.has(name))) void this.load();
  }

  private async load(): Promise<void> {
    const { hass, profileId, trackId, sectionId } = this;
    this.errorMessage = "";
    this.section = undefined;
    if (hass === undefined || sectionId === "") return;
    try {
      const section = await getLessonSection(hass, profileId, trackId, sectionId);
      if (sectionId !== this.sectionId || trackId !== this.trackId) return;
      this.section = section;
      await this.updateComplete;
      this.dispatchEvent(new CustomEvent("ll-lesson-loaded", { detail: { section } }));
    } catch {
      if (sectionId === this.sectionId) this.errorMessage = this.t("lesson.unavailable");
    }
  }

  protected render() {
    if (this.errorMessage !== "") {
      return html`<div class="error" role="alert">
        <div>${this.errorMessage}</div>
        <ll-button @click=${() => void this.load()}>${this.t("state.retry")}</ll-button>
      </div>`;
    }
    const section = this.section;
    if (section === undefined) return html`<p class="muted">${this.t("lesson.loading")}</p>`;
    const period = validityText(section.validity, this.language, this.t);
    // Numbers and dates of a lesson are written the way of its own language.
    const locale = languageFallback(section.language || this.language);
    return html`<article class="setup">
      <div lang=${section.language || nothing}>
        <p class="muted">${section.lesson_title}</p>
        ${this.untitled ? nothing : html`<h2 tabindex="-1">${section.title}</h2>`}
      </div>
      ${period === ""
        ? nothing
        : section.validity?.status === "current"
          ? html`<p class="muted">${period}</p>`
          : html`<div class="notice"><strong>${period}</strong></div>`}
      <div class="course" lang=${section.language || nothing}>
        ${renderBlocks(section.blocks, { locale })}
      </div>
    </article>`;
  }
}

/** Ways back to the lesson after a mistake. The session stays open underneath. */
export class LockLearnLessonLinks extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistantLike;
  @property() profileId = "";
  @property() trackId = "";
  @property() itemId = "";
  /** Sections already known: nothing to ask. */
  @property({ attribute: false }) given?: LessonSectionLink[];
  @property() language: UiLanguage = "en";

  @state() private sections: LessonSectionLink[] = [];
  @state() private shown?: LessonSectionLink;

  static styles = [
    sessionStyles,
    css`
      :host {
        max-width: none;
        margin-inline: 0;
      }

      :host([hidden]) {
        display: none;
      }

      locklearn-lesson-section {
        padding-block-start: var(--ll-space-4);
      }
    `,
  ];

  private readonly t: Translate = (key, values) =>
    fillText(translate(this.language, key), values);

  protected willUpdate(changed: Map<PropertyKey, unknown>): void {
    if (this.given !== undefined) this.sections = this.given;
    else if (["itemId", "trackId", "profileId"].some((name) => changed.has(name))) void this.load();
    this.hidden = this.sections.length === 0;
  }

  private async load(): Promise<void> {
    const { hass, profileId, trackId, itemId } = this;
    this.sections = [];
    this.shown = undefined;
    if (hass === undefined || trackId === "" || itemId === "") return;
    try {
      const sections = await getLessonsForItem(hass, profileId, trackId, itemId);
      if (itemId === this.itemId) this.sections = sections;
    } catch {
      // A lesson is a help here: the correction is complete without it.
    }
  }

  protected render() {
    if (this.sections.length === 0) return nothing;
    return html`<div class="setup">
      <h3>${this.t("lesson.readAgain")}</h3>
      <div class="actions">
        ${this.sections.map(
          (section) => html`<ll-button aria-haspopup="dialog" @click=${() => (this.shown = section)}
            >${section.title}</ll-button
          >`,
        )}
      </div>
      <ll-sheet
        .heading=${this.shown?.title ?? ""}
        .closeLabel=${this.t("common.close")}
        ?open=${this.shown !== undefined}
        @ll-close=${() => (this.shown = undefined)}
      >
        ${this.shown === undefined
          ? nothing
          : html`<locklearn-lesson-section
              untitled
              .hass=${this.hass}
              .profileId=${this.profileId}
              .trackId=${this.trackId}
              .sectionId=${this.shown.section_id}
              .language=${this.language}
            ></locklearn-lesson-section>`}
      </ll-sheet>
    </div>`;
  }
}

if (globalThis.customElements !== undefined) {
  if (customElements.get("locklearn-lesson-section") === undefined) {
    customElements.define("locklearn-lesson-section", LockLearnLessonSection);
  }
  if (customElements.get("locklearn-lesson-links") === undefined) {
    customElements.define("locklearn-lesson-links", LockLearnLessonLinks);
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "locklearn-lesson-section": LockLearnLessonSection;
    "locklearn-lesson-links": LockLearnLessonLinks;
  }
}
