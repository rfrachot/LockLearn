import { LitElement, css, html, nothing, type PropertyValues, type TemplateResult } from "lit";
import { customElement, property, query } from "lit/decorators.js";

/**
 * Shared components of the design system (ADR-0059). They read `--ll-*` tokens
 * only. Visible text is always given by the caller, already translated.
 */

const focusRing = css`
  :focus-visible {
    outline: var(--ll-focus-width) solid var(--ll-lamp-text);
    outline-offset: 3px;
  }
`;

/**
 * Button for actions. `disabled` blocks the click. Inside a `<form>` use a
 * native submit button: a shadow root button cannot submit an outer form.
 */
@customElement("ll-button")
export class LlButton extends LitElement {
  static shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };

  static styles = [
    focusRing,
    css`
      :host {
        display: inline-block;
      }
      :host([disabled]) {
        pointer-events: none;
      }
      button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: var(--ll-space-2);
        width: 100%;
        min-height: 52px;
        padding: var(--ll-space-2) 22px;
        border: 1px solid transparent;
        border-radius: var(--ll-radius-control);
        color: var(--ll-text);
        background: transparent;
        font: 700 var(--ll-text-body) / 1.2 var(--ll-font-ui);
        overflow-wrap: anywhere;
        cursor: pointer;
        transition:
          background-color var(--ll-motion-fast),
          transform var(--ll-motion-fast) var(--ll-ease);
      }
      button:active {
        transform: scale(var(--ll-press-scale));
      }
      button:disabled {
        opacity: 0.55;
        cursor: default;
      }
      .primary {
        color: var(--ll-on-lamp);
        background: var(--ll-lamp);
      }
      .primary:hover {
        background: color-mix(in srgb, var(--ll-lamp) 86%, white);
      }
      .secondary {
        border-color: var(--ll-edge);
        background: var(--ll-raised);
      }
      .secondary:hover {
        background: color-mix(in srgb, var(--ll-raised) 90%, var(--ll-text));
      }
      .quiet {
        padding-inline: var(--ll-space-3);
        color: var(--ll-lamp-text);
      }
      .quiet:hover {
        background: var(--ll-surface);
      }
    `,
  ];

  @property() variant: "primary" | "secondary" | "quiet" = "secondary";
  @property({ type: Boolean, reflect: true }) disabled = false;
  /** Accessible name, when the visible text alone does not tell two buttons apart. */
  @property() label = "";

  protected render(): TemplateResult {
    return html`<button
      type="button"
      class=${this.variant}
      aria-label=${this.label || nothing}
      ?disabled=${this.disabled}
    >
      <slot></slot>
    </button>`;
  }
}

/** Surface. `lit` marks the single thing to do now: one per screen at most. */
@customElement("ll-card")
export class LlCard extends LitElement {
  static styles = css`
    :host {
      display: block;
      padding: var(--ll-space-5);
      border: 1px solid var(--ll-line);
      border-radius: var(--ll-radius-card);
      color: var(--ll-text);
      background: var(--ll-surface);
      overflow-wrap: anywhere;
    }
    :host([lit]) {
      border-color: var(--ll-lit-edge);
      border-radius: var(--ll-radius-lit);
      background: linear-gradient(var(--ll-lit-top), var(--ll-raised) 70%);
      box-shadow: var(--ll-lit-shadow);
    }
  `;

  @property({ type: Boolean, reflect: true }) lit = false;

  protected render(): TemplateResult {
    return html`<slot></slot>`;
  }
}

/** Short label. The text carries the meaning; the tone only supports it. */
@customElement("ll-chip")
export class LlChip extends LitElement {
  static styles = css`
    :host {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 3px 10px;
      border: 1px solid var(--ll-edge);
      border-radius: var(--ll-radius-pill);
      color: var(--ll-muted);
      font: 400 var(--ll-text-tiny) / 1.5 var(--ll-font-ui);
    }
    :host([tone="active"]) {
      border-color: currentColor;
      color: var(--ll-lamp-text);
    }
    :host([tone="ok"]) {
      border-color: currentColor;
      color: var(--ll-ok);
      background: var(--ll-ok-bg);
    }
    :host([tone="ko"]) {
      border-color: currentColor;
      color: var(--ll-ko);
      background: var(--ll-ko-bg);
    }
  `;

  @property({ reflect: true }) tone: "neutral" | "active" | "ok" | "ko" = "neutral";

  protected render(): TemplateResult {
    return html`<slot></slot>`;
  }
}

/** Above this count single ticks are too thin to read: draw a plain bar. */
export const MAX_PROGRESS_TICKS = 40;

export function progressBounds(value: number, max: number): { value: number; max: number } {
  const safeMax = Number.isFinite(max) && max > 0 ? max : 0;
  const safeValue = Number.isFinite(value) ? Math.min(Math.max(value, 0), safeMax) : 0;
  return { value: safeValue, max: safeMax };
}

/** The filament: one tick per card. */
@customElement("ll-progress")
export class LlProgress extends LitElement {
  static styles = css`
    :host {
      display: block;
    }
    .track {
      display: flex;
      gap: 3px;
      height: 16px;
    }
    .tick,
    .bar {
      flex: 1;
      border-radius: 2px;
      background: var(--ll-tick-off);
      transition:
        background-color var(--ll-motion-enter),
        transform var(--ll-motion-enter) var(--ll-ease);
    }
    /* Seen, not finished: half the light. */
    .tick.started {
      background: color-mix(in srgb, var(--ll-tick) 45%, var(--ll-tick-off));
    }
    .tick.on,
    .fill {
      background: var(--ll-tick);
    }
    .bar {
      overflow: hidden;
    }
    .fill {
      height: 100%;
      transition: width var(--ll-motion-enter) var(--ll-ease);
    }
  `;

  @property({ type: Number }) value = 0;
  @property({ type: Number }) max = 0;
  /** Steps begun but not finished, drawn after the finished ones. */
  @property({ type: Number }) started = 0;
  /** Accessible name, required. */
  @property() label = "";

  protected render(): TemplateResult {
    const { value, max } = progressBounds(this.value, this.max);
    const ticks = Number.isInteger(max) && max > 0 && max <= MAX_PROGRESS_TICKS;
    return html`<div
      class="track"
      role="progressbar"
      aria-label=${this.label}
      aria-valuemin="0"
      aria-valuemax=${max}
      aria-valuenow=${value}
    >
      ${ticks
        ? Array.from(
            { length: max },
            (_unused, index) =>
              html`<span
                class="tick ${index < value ? "on" : index < value + this.started ? "started" : ""}"
              ></span>`,
          )
        : html`<span class="bar"
            ><div class="fill" style="width: ${max === 0 ? 0 : (value / max) * 100}%"></div
          ></span>`}
    </div>`;
  }
}

/**
 * Modal sheet on a native dialog, which brings the focus trap, the inert page
 * and focus restoration. The owner controls `open` and reacts to `ll-close`.
 */
@customElement("ll-sheet")
export class LlSheet extends LitElement {
  static styles = [
    focusRing,
    css`
      dialog {
        box-sizing: border-box;
        width: min(960px, 100%);
        max-width: none;
        max-height: min(78vh, 720px);
        margin: auto auto 0;
        padding: var(--ll-space-5) max(var(--ll-space-5), env(safe-area-inset-right))
          max(var(--ll-space-5), env(safe-area-inset-bottom))
          max(var(--ll-space-5), env(safe-area-inset-left));
        border: 1px solid var(--ll-line);
        border-bottom: 0;
        border-radius: var(--ll-radius-lit) var(--ll-radius-lit) 0 0;
        color: var(--ll-text);
        background: var(--ll-surface);
        box-shadow: var(--ll-shadow);
        font-family: var(--ll-font-ui);
        overflow: auto;
      }
      dialog::backdrop {
        background: var(--ll-scrim, rgb(0 0 0 / 50%));
      }
      dialog[open] {
        animation: rise var(--ll-motion-enter) var(--ll-ease) backwards;
      }
      dialog[open]::backdrop {
        animation: fade var(--ll-motion-enter) backwards;
      }
      @keyframes rise {
        from {
          opacity: 0;
          transform: translateY(32px);
        }
      }
      @keyframes fade {
        from {
          opacity: 0;
        }
      }
      /* The bottom of a large screen is far from the hand and from the eye. */
      @media (min-width: 700px) {
        dialog {
          width: min(560px, 100%);
          max-height: min(86vh, 720px);
          margin: auto;
          border-bottom: 1px solid var(--ll-line);
          border-radius: var(--ll-radius-lit);
        }
      }
      header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--ll-space-4);
      }
      h2 {
        margin: 0;
        font: 700 var(--ll-text-title) / 1.2 var(--ll-font-display);
      }
      button {
        flex: none;
        width: 44px;
        height: 44px;
        border: 0;
        border-radius: var(--ll-radius-control);
        color: var(--ll-muted);
        background: transparent;
        font: 400 1.5rem/1 var(--ll-font-ui);
        cursor: pointer;
      }
      button:hover {
        color: var(--ll-text);
        background: var(--ll-raised);
      }
    `,
  ];

  @property({ type: Boolean, reflect: true }) open = false;
  @property() heading = "";
  @property() closeLabel = "";
  @query("dialog") private dialog!: HTMLDialogElement;

  protected updated(changed: PropertyValues<this>): void {
    if (!changed.has("open")) return;
    if (this.open && !this.dialog.open) this.dialog.showModal();
    else if (!this.open && this.dialog.open) this.dialog.close();
  }

  private requestClose(event: Event): void {
    event.preventDefault();
    this.dispatchEvent(new CustomEvent("ll-close", { bubbles: true, composed: true }));
  }

  private handleClick(event: MouseEvent): void {
    if (event.target !== this.dialog) return;
    // The padding also targets the dialog: only a click outside its box closes.
    const box = this.dialog.getBoundingClientRect();
    const inside =
      event.clientX >= box.left &&
      event.clientX <= box.right &&
      event.clientY >= box.top &&
      event.clientY <= box.bottom;
    if (!inside) this.requestClose(event);
  }

  protected render(): TemplateResult {
    return html`<dialog
      aria-labelledby="heading"
      @cancel=${this.requestClose}
      @click=${this.handleClick}
    >
      <header>
        <h2 id="heading">${this.heading}</h2>
        <button type="button" aria-label=${this.closeLabel} @click=${this.requestClose}>×</button>
      </header>
      <slot></slot>
    </dialog>`;
  }
}

export interface LlNavItem {
  id: string;
  label: string;
  icon?: TemplateResult;
}

/** Primary navigation: bottom bar on phones, `wide` for a top bar. */
@customElement("ll-nav")
export class LlNav extends LitElement {
  static styles = [
    focusRing,
    css`
      nav {
        display: grid;
        grid-auto-flow: column;
        grid-auto-columns: minmax(0, 1fr);
        padding: 0 6px max(var(--ll-space-2), env(safe-area-inset-bottom));
        border-top: 1px solid var(--ll-line);
        background: var(--ll-surface);
      }
      button {
        position: relative;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 3px;
        min-width: 0;
        min-height: 60px;
        padding: 0;
        border: 0;
        border-radius: var(--ll-radius-control);
        color: var(--ll-muted);
        background: transparent;
        font: 400 var(--ll-text-tiny) / 1.3 var(--ll-font-ui);
        overflow-wrap: anywhere;
        cursor: pointer;
      }
      button:focus-visible {
        outline-offset: -3px;
      }
      button:hover {
        color: var(--ll-text);
      }
      button[aria-current] {
        color: var(--ll-lamp-text);
        font-weight: 700;
      }
      button[aria-current]::before {
        content: "";
        position: absolute;
        top: -1px;
        width: 26px;
        height: 3px;
        border-radius: 0 0 3px 3px;
        background: var(--ll-tick);
      }
      :host([wide]) nav {
        display: flex;
        gap: var(--ll-space-1);
        padding: 0;
        border: 0;
        background: transparent;
      }
      :host([wide]) button {
        flex-direction: row;
        gap: var(--ll-space-2);
        padding: 0 var(--ll-space-4);
        font-size: var(--ll-text-body);
        white-space: nowrap;
      }
    `,
  ];

  @property({ attribute: false }) items: readonly LlNavItem[] = [];
  @property() current = "";
  /** Accessible name of the landmark, required. */
  @property() label = "";
  @property({ type: Boolean, reflect: true }) wide = false;

  private select(id: string): void {
    this.dispatchEvent(
      new CustomEvent<{ id: string }>("ll-navigate", {
        detail: { id },
        bubbles: true,
        composed: true,
      }),
    );
  }

  protected render(): TemplateResult {
    return html`<nav aria-label=${this.label}>
      ${this.items.map(
        (item) => html`<button
          type="button"
          aria-current=${item.id === this.current ? "page" : nothing}
          @click=${() => this.select(item.id)}
        >
          ${item.icon ?? nothing}<span>${item.label}</span>
        </button>`,
      )}
    </nav>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "ll-button": LlButton;
    "ll-card": LlCard;
    "ll-chip": LlChip;
    "ll-progress": LlProgress;
    "ll-sheet": LlSheet;
    "ll-nav": LlNav;
  }
}
