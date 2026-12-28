import { css, html, LitElement, nothing } from "lit";
import { property, state } from "lit/decorators.js";

import {
  amountText,
  emptyRow,
  firstActive,
  isEmptyRow,
  isWholeRow,
  labelOf,
  MAX_ROWS,
  searchReference,
  SIDES,
  total,
  type BalanceRow,
  type ReferenceEntry,
  type Side,
} from "./balance-model";
import { formatDecimal, type ExerciseField } from "./exercise-model";
import { translate, type TranslationKey, type UiLanguage } from "./i18n";
import { ICONS } from "./icons";
import { fillText, sessionStyles } from "./session-ui";

const CELLS = ["key", ...SIDES] as const;
type Cell = (typeof CELLS)[number];

/** Rows to type, a search in the reference table, and both totals as they change. */
export class LockLearnBalanceTable extends LitElement {
  @property({ attribute: false }) field?: ExerciseField;
  @property({ attribute: false }) rows: BalanceRow[] = [];
  @property({ attribute: false }) entries: readonly ReferenceEntry[] = [];
  @property() language: UiLanguage = "en";
  @property({ type: Boolean }) disabled = false;
  /** Shows which rows cannot be read. */
  @property({ type: Boolean }) unread = false;

  @state() private open = -1;
  @state() private active = 0;
  private focusOn?: string;

  static styles = [
    sessionStyles,
    css`
      :host {
        max-width: none;
        margin-inline: 0;
      }

      .grid {
        display: grid;
        gap: var(--ll-space-2);
        margin: 0;
        padding: 0;
        list-style: none;
      }

      .head,
      .line,
      .foot {
        display: grid;
        grid-template-columns: minmax(0, 2fr) minmax(0, 1fr) minmax(0, 1fr) 44px;
        align-items: start;
        gap: var(--ll-space-2);
      }

      .head,
      .name {
        color: var(--ll-muted);
        font-size: var(--ll-text-small);
      }

      .cell {
        position: relative;
        display: grid;
        gap: 2px;
        min-width: 0;
      }

      .cell .name {
        display: none;
      }

      .amount input,
      .foot strong {
        text-align: end;
        font-variant-numeric: tabular-nums;
      }

      input[aria-invalid="true"] {
        border-color: var(--ll-ko);
      }

      .label {
        min-height: 1.3em;
        color: var(--ll-muted);
        font-size: var(--ll-text-small);
      }

      [role="listbox"] {
        position: absolute;
        inset-block-start: 100%;
        inset-inline: 0;
        z-index: 3;
        max-height: 264px;
        margin: 0;
        padding: 4px;
        overflow-y: auto;
        border: 1px solid var(--ll-edge);
        border-radius: var(--ll-radius-control);
        background: var(--ll-surface);
        box-shadow: 0 8px 24px rgb(0 0 0 / 25%);
        list-style: none;
      }

      [role="option"] {
        display: flex;
        align-items: center;
        gap: var(--ll-space-2);
        min-height: 44px;
        padding: 4px 10px;
        border-radius: 8px;
        cursor: pointer;
      }

      [role="option"][aria-selected="true"] {
        outline: 2px solid var(--ll-lamp-text);
        outline-offset: -2px;
      }

      [role="option"] strong {
        font-variant-numeric: tabular-nums;
      }

      .remove {
        display: grid;
        place-items: center;
        width: 44px;
        height: 48px;
        padding: 0;
        border: 0;
        color: var(--ll-muted);
        background: transparent;
        cursor: pointer;
      }

      .foot {
        align-items: center;
        padding-block: var(--ll-space-2);
        border-top: 2px solid var(--ll-line);
      }

      .gap {
        min-height: 1.5em;
        margin-block-end: var(--ll-space-2);
      }

      .even {
        color: var(--ll-ok);
      }

      @media (max-width: 600px) {
        .head {
          display: none;
        }

        .line {
          grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) 44px;
          padding-block-end: var(--ll-space-3);
          border-bottom: 1px solid var(--ll-line);
        }

        .line .key {
          grid-column: 1 / 3;
        }

        .line .remove {
          grid-column: 3;
          grid-row: 1;
          margin-block-start: 1.4em;
        }

        .line .left {
          grid-column: 1;
        }

        .cell .name {
          display: block;
        }

        .foot {
          grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) 44px;
        }

        .foot .title {
          grid-column: 1 / -1;
        }

        .foot small {
          display: block;
        }
      }

      @media (min-width: 601px) {
        .foot small {
          display: none;
        }
      }
    `,
  ];

  private t(key: TranslationKey, values?: Record<string, string | number>): string {
    return fillText(translate(this.language, key), values);
  }

  protected updated(): void {
    if (this.focusOn === undefined) return;
    this.renderRoot.querySelector<HTMLElement>(this.focusOn)?.focus();
    this.focusOn = undefined;
  }

  /** The first thing to correct, or the first cell. */
  async focus(): Promise<void> {
    // The rows to correct are only marked once this table is drawn again.
    await this.updateComplete;
    const target =
      this.renderRoot.querySelector<HTMLElement>('[aria-invalid="true"]') ??
      this.renderRoot.querySelector<HTMLElement>("input");
    target?.focus();
  }

  private shownRows(): BalanceRow[] {
    return this.rows.length === 0 ? [emptyRow(), emptyRow()] : this.rows;
  }

  private change(rows: BalanceRow[]): void {
    this.dispatchEvent(new CustomEvent("ll-rows", { detail: rows }));
  }

  private setCell(place: number, cell: Cell, value: string): void {
    this.change(
      this.shownRows().map((row, index) => (index === place ? { ...row, [cell]: value } : row)),
    );
  }

  private choose(place: number, entry: ReferenceEntry): void {
    this.open = -1;
    this.setCell(place, "key", entry.key);
    this.focusOn = `#cell-${place}-left`;
  }

  private addRow(): void {
    const rows = this.shownRows();
    if (rows.length >= MAX_ROWS) return;
    this.focusOn = `#cell-${rows.length}-key`;
    this.change([...rows, emptyRow()]);
  }

  private removeRow(place: number): void {
    const rows = this.shownRows().filter((_row, index) => index !== place);
    this.focusOn = `#cell-${Math.min(place, Math.max(0, rows.length - 1))}-key`;
    this.change(rows.length === 0 ? [emptyRow()] : rows);
  }

  /** Enter goes on to the next cell, and adds a row after the last one. */
  private advance(event: KeyboardEvent, place: number, cell: Cell): void {
    if (event.key !== "Enter" || event.isComposing) return;
    event.preventDefault();
    const row = this.shownRows()[place];
    // An amount on one side ends the row: the other side stays empty.
    const done = cell === "right" || (cell === "left" && row.left.trim() !== "");
    if (!done) {
      this.renderRoot
        .querySelector<HTMLElement>(`#cell-${place}-${cell === "key" ? "left" : "right"}`)
        ?.focus();
    } else if (place + 1 < this.shownRows().length) {
      this.renderRoot.querySelector<HTMLElement>(`#cell-${place + 1}-key`)?.focus();
    } else {
      this.addRow();
    }
  }

  private searchKeys(event: KeyboardEvent, place: number, found: ReferenceEntry[]): void {
    if (this.open === place && found.length > 0) {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        const by = event.key === "ArrowDown" ? 1 : -1;
        this.active =
          this.active < 0 && by < 0
            ? found.length - 1
            : (this.active + by + found.length) % found.length;
        return;
      }
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        this.open = -1;
        return;
      }
      if (event.key === "Enter" && this.active >= 0) {
        event.preventDefault();
        this.choose(place, found[Math.min(this.active, found.length - 1)]);
        return;
      }
    }
    this.advance(event, place, "key");
  }

  protected render() {
    const { field } = this;
    if (field === undefined) return nothing;
    const rows = this.shownRows();
    return html`<div class="head" aria-hidden="true">
        <span>${field.key_label}</span><span>${field.left_label}</span
        ><span>${field.right_label}</span>
      </div>
      <ol class="grid">
        ${rows.map((row, place) => this.renderRow(field, row, place))}
      </ol>
      ${this.renderTotals(field, rows)}
      <div class="actions" lang=${this.language}>
        <ll-button @click=${() => this.addRow()} ?disabled=${this.disabled || rows.length >= MAX_ROWS}
          >${this.t("balance.addRow")}</ll-button
        >
      </div>`;
  }

  private renderRow(field: ExerciseField, row: BalanceRow, place: number) {
    const found = this.open === place ? searchReference(this.entries, row.key) : [];
    const broken =
      this.unread && !isEmptyRow(row) && !isWholeRow(row, this.language, field.unit);
    const label = labelOf(this.entries, row.key);
    const name = (text: string | undefined) =>
      this.t("balance.cell", { name: text ?? "", n: place + 1 });
    return html`<li class="line">
      <div class="cell key">
        <span class="name" aria-hidden="true">${field.key_label}</span>
        <input
          id=${`cell-${place}-key`}
          type="text"
          role="combobox"
          aria-autocomplete="list"
          autocomplete="off"
          autocapitalize="off"
          spellcheck="false"
          maxlength="40"
          aria-label=${name(field.key_label)}
          aria-expanded=${found.length > 0 ? "true" : "false"}
          aria-controls=${`keys-${place}`}
          aria-activedescendant=${found.length > 0 && this.active >= 0 ? `key-${place}-${this.active}` : nothing}
          aria-describedby=${`label-${place}`}
          aria-invalid=${broken ? "true" : "false"}
          .value=${row.key}
          ?disabled=${this.disabled}
          @input=${(event: Event) => {
            const typed = (event.currentTarget as HTMLInputElement).value;
            this.open = place;
            this.active = firstActive(searchReference(this.entries, typed), typed);
            this.setCell(place, "key", typed);
          }}
          @blur=${() => {
            this.open = -1;
          }}
          @keydown=${(event: KeyboardEvent) => this.searchKeys(event, place, found)}
        />
        <span class="label" id=${`label-${place}`}>${label}</span>
        ${found.length === 0
          ? nothing
          : html`<ul id=${`keys-${place}`} role="listbox" aria-label=${field.key_label ?? ""}>
              ${found.map(
                (entry, index) => html`<li
                  id=${`key-${place}-${index}`}
                  role="option"
                  aria-selected=${index === this.active ? "true" : "false"}
                  @mousedown=${(event: Event) => event.preventDefault()}
                  @click=${() => this.choose(place, entry)}
                >
                  <strong>${entry.key}</strong><span>${entry.label}</span>
                </li>`,
              )}
            </ul>`}
      </div>
      ${SIDES.map(
        (side) => html`<div class="cell amount ${side}">
          <span class="name" aria-hidden="true">${field[`${side}_label`]}</span>
          <input
            id=${`cell-${place}-${side}`}
            type="text"
            inputmode="decimal"
            autocomplete="off"
            aria-label=${name(field[`${side}_label`])}
            aria-invalid=${broken ? "true" : "false"}
            .value=${row[side]}
            ?disabled=${this.disabled}
            @input=${(event: Event) =>
              this.setCell(place, side, (event.currentTarget as HTMLInputElement).value)}
            @keydown=${(event: KeyboardEvent) => this.advance(event, place, side)}
          />
        </div>`,
      )}
      <button
        type="button"
        class="remove"
        aria-label=${this.t("balance.removeRow", { n: place + 1 })}
        ?disabled=${this.disabled}
        @click=${() => this.removeRow(place)}
      >
        ${ICONS.close}
      </button>
    </li>`;
  }

  private renderTotals(field: ExerciseField, rows: BalanceRow[]) {
    const sums = SIDES.map((side) => total(rows, side, this.language, field.unit));
    const gap = sums[0] > sums[1] ? sums[0] - sums[1] : sums[1] - sums[0];
    const write = (value: bigint) =>
      formatDecimal(amountText(value), field.places ?? 0, this.language, field.unit);
    const name = (side: Side) => field[`${side}_label`];
    return html`<div class="foot">
        <span class="title" lang=${this.language}>${this.t("balance.totals")}</span>
        ${SIDES.map(
          (side, index) => html`<strong><small>${name(side)}</small>${write(sums[index])}</strong>`,
        )}
      </div>
      <p class="gap ${gap === 0n && sums[0] > 0n ? "even" : "muted"}" role="status" lang=${this.language}>
        ${sums[0] === 0n && sums[1] === 0n
          ? nothing
          : gap === 0n
            ? this.t("balance.even")
            : this.t("balance.gap", { amount: write(gap) })}
      </p>`;
  }
}

if (
  globalThis.customElements !== undefined &&
  customElements.get("ll-balance-table") === undefined
) {
  customElements.define("ll-balance-table", LockLearnBalanceTable);
}

declare global {
  interface HTMLElementTagNameMap {
    "ll-balance-table": LockLearnBalanceTable;
  }
}
