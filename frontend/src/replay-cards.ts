import { LitElement, css, html, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import { keyed } from "lit/directives/keyed.js";

import type { GameItem } from "./games-model";
import { interfaceLanguage, translate } from "./i18n";
import { pictureOf } from "./illustrations";
import { shuffled } from "./practice-model";
import type { HomeAssistantLike, ReadingAidState } from "./protocol";
import type { ReadingAid } from "./reading-aid";
import {
  fillText,
  renderCelebration,
  renderPicture,
  sessionStyles,
  type Translate,
} from "./session-ui";

/**
 * A few cards again, one by one, until each one was found (UX-R.11). It asks to
 * remember before showing the answer. Practice only: nothing is sent or stored.
 */
export class LockLearnReplayCards extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistantLike;
  @property({ attribute: false }) items: readonly GameItem[] = [];
  @property({ attribute: false }) aid!: ReadingAid;
  /** Same content as in `aid`: draws again when the readings arrive. */
  @property({ attribute: false }) readings?: ReadingAidState;

  @state() private left: GameItem[] = [];
  @state() private shown = false;
  @state() private step = 0;

  static styles = [
    sessionStyles,
    css`
      :host {
        width: 100%;
        max-width: none;
      }
      .face {
        display: grid;
        place-items: center;
        gap: var(--ll-space-3);
        min-height: 220px;
        text-align: center;
      }
      .face strong {
        font: 400 min(24vw, 6rem) / 1.2 var(--ll-font-ui);
      }
      .face .long {
        font-size: min(14vw, 4rem);
      }
      .face p {
        min-height: 2em;
        margin: 0;
        color: var(--ll-ok);
        font-size: var(--ll-text-title);
      }
      .face p span {
        display: inline-block;
        animation: reveal var(--ll-motion-enter) var(--ll-ease) backwards;
      }
    `,
  ];

  protected willUpdate(changed: Map<PropertyKey, unknown>): void {
    if (!changed.has("items")) return;
    this.left = shuffled(this.items);
    this.shown = false;
    this.step += 1;
  }

  private readonly t: Translate = (key, values) =>
    fillText(translate(interfaceLanguage(this.hass), key), values);

  private answer(known: boolean): void {
    const [first, ...others] = this.left;
    this.left = known ? others : [...others, first];
    this.shown = false;
    this.step += 1;
  }

  private close(): void {
    this.dispatchEvent(
      new CustomEvent("locklearn-replay-done", { bubbles: true, composed: true }),
    );
  }

  protected render() {
    const item = this.left[0];
    if (item === undefined) {
      return html`<ll-card class="enter" lit>
        <div class="setup">
          ${renderCelebration()}
          <h2>${this.t("replay.done")}</h2>
          <div class="actions">
            <ll-button variant="primary" @click=${this.close}>${this.t("replay.back")}</ll-button>
          </div>
        </div>
      </ll-card>`;
    }
    return html`${keyed(
      this.step,
      html`<ll-card class="enter" lit>
        <div class="setup">
          <p class="muted">${this.t("replay.left", { n: this.left.length })}</p>
          <div class="face" aria-live="polite">
            <strong class=${[...item.sign.text].length > 2 ? "long" : ""}
              >${this.aid.text(item.sign.text, item.sign.language, item.clue.language)}</strong
            >
            ${this.shown ? renderPicture(pictureOf(item.sign, item.clue)) : nothing}
            <p>
              ${this.shown
                ? html`<span>${this.aid.text(item.clue.text, item.clue.language, item.sign.language)}</span>`
                : nothing}
            </p>
          </div>
          <div class="actions">
            ${this.shown
              ? html`<ll-button variant="primary" @click=${() => this.answer(true)}
                    >${this.t("replay.known")}</ll-button
                  >
                  <ll-button @click=${() => this.answer(false)}>${this.t("replay.again")}</ll-button>`
              : html`<ll-button variant="primary" @click=${() => (this.shown = true)}
                  >${this.t("replay.show")}</ll-button
                >`}
          </div>
        </div>
      </ll-card>`,
    )}
    <div class="actions">
      <ll-button variant="quiet" @click=${this.close}>${this.t("play.stop")}</ll-button>
    </div>`;
  }
}

if (
  globalThis.customElements !== undefined &&
  customElements.get("locklearn-replay-cards") === undefined
) {
  customElements.define("locklearn-replay-cards", LockLearnReplayCards);
}

declare global {
  interface HTMLElementTagNameMap {
    "locklearn-replay-cards": LockLearnReplayCards;
  }
}
