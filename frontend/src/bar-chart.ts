import { LitElement, css, html, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";

export interface Bar {
  /** Short text under the bar. */
  tick: string;
  /** Full sentence: read aloud, and shown when the bar is chosen. */
  description: string;
  value: number;
  /** The value as the language writes it. */
  text?: string;
}

/** Labels above bars stay rare: the highest one, and the main one when there is room. */
export function labelledBars(values: readonly number[], main: number): Set<number> {
  const highest = Math.max(0, ...values);
  const labels = new Set<number>();
  if (highest > 0) labels.add(values.indexOf(highest));
  if (values.length <= 7 && (values[main] ?? 0) > 0) labels.add(main);
  return labels;
}

/** One series of daily counts. One tab stop; arrow keys move between the days. */
@customElement("ll-bars")
export class LlBars extends LitElement {
  static styles = css`
    :host {
      display: block;
      min-width: 0;
      color: var(--ll-muted);
      font: var(--ll-text-small) / 1.4 var(--ll-font-ui);
    }
    .plot {
      display: flex;
      height: 120px;
      padding-top: 18px;
    }
    button {
      display: flex;
      flex: 1 1 0;
      flex-direction: column;
      align-items: center;
      min-width: 0;
      padding: 0;
      border: 0;
      color: inherit;
      background: transparent;
      font: inherit;
      font-size: var(--ll-text-tiny);
      cursor: pointer;
    }
    button:focus-visible {
      outline: var(--ll-focus-width) solid var(--ll-lamp-text);
      outline-offset: 1px;
      border-radius: 4px;
    }
    .column {
      display: flex;
      flex: 1;
      align-items: flex-end;
      justify-content: center;
      width: 100%;
      border-bottom: 1px solid var(--ll-line);
    }
    .bar {
      position: relative;
      width: calc(100% - 4px);
      max-width: 24px;
      border-radius: 4px 4px 0 0;
      background: var(--ll-bar, var(--ll-srs-new));
    }
    .bar.main {
      background: var(--ll-tick);
    }
    button:hover .bar:not(.none),
    button[aria-pressed="true"] .bar:not(.none) {
      box-shadow: 0 0 0 2px var(--ll-edge);
    }
    .value {
      position: absolute;
      bottom: 100%;
      left: 50%;
      color: var(--ll-text);
      font-weight: 700;
      font-variant-numeric: tabular-nums;
      overflow-wrap: normal;
      white-space: nowrap;
      transform: translateX(-50%);
    }
    .tick {
      padding-top: 4px;
      white-space: nowrap;
    }
    button[aria-pressed="true"] .tick {
      color: var(--ll-text);
      font-weight: 700;
    }
    p {
      margin: var(--ll-space-2) 0 0;
      color: var(--ll-text);
    }
  `;

  @property({ attribute: false }) bars: readonly Bar[] = [];
  /** Accessible name, required. */
  @property() label = "";
  /** The bar shown first: today. */
  @property({ type: Number }) main = 0;
  @state() private chosen: number | null = null;

  protected willUpdate(changed: Map<PropertyKey, unknown>): void {
    const previous = changed.get("bars") as readonly Bar[] | undefined;
    if (previous !== undefined && previous.length !== this.bars.length) this.chosen = null;
  }

  private move(event: KeyboardEvent, index: number): void {
    const last = this.bars.length - 1;
    const target = {
      ArrowLeft: Math.max(0, index - 1),
      ArrowRight: Math.min(last, index + 1),
      Home: 0,
      End: last,
    }[event.key];
    if (target === undefined) return;
    event.preventDefault();
    this.chosen = target;
    this.renderRoot.querySelectorAll("button")[target]?.focus();
  }

  protected render() {
    const values = this.bars.map((bar) => bar.value);
    const highest = Math.max(1, ...values);
    const labels = labelledBars(values, this.main);
    const chosen = this.chosen ?? this.main;
    return html`<div class="plot" role="group" aria-label=${this.label}>
        ${this.bars.map(
          (bar, index) => html`<button
            type="button"
            aria-label=${bar.description}
            aria-pressed=${index === chosen ? "true" : "false"}
            tabindex=${index === chosen ? 0 : -1}
            @click=${() => (this.chosen = index)}
            @pointerenter=${() => (this.chosen = index)}
            @keydown=${(event: KeyboardEvent) => this.move(event, index)}
          >
            <span class="column"
              ><span
                class="bar ${index === this.main ? "main" : ""} ${bar.value === 0 ? "none" : ""}"
                style="height: ${(bar.value / highest) * 100}%"
                >${labels.has(index)
                  ? html`<span class="value">${bar.text ?? bar.value}</span>`
                  : nothing}</span
              ></span
            >
            <span class="tick">${bar.tick}</span>
          </button>`,
        )}
      </div>
      <p aria-hidden="true">${this.bars[chosen]?.description}</p>`;
  }
}
