import { css, html, nothing, type TemplateResult } from "lit";

import "./asset-image";
import { contentText, formatDate, formatDecimal, type CourseNode } from "./exercise-model";
import type { UiLanguage } from "./i18n";

/**
 * Draws the closed list of blocks of `docs/data/EXERCISE_MODEL.md`. Unknown blocks are
 * skipped, and a text is always a text: nothing from a Pack is read as HTML.
 */

type Rendered = TemplateResult | string | typeof nothing;

export interface BlockOptions {
  locale: UiLanguage;
  /** Draws the place of an answer inside a sentence or a table. */
  field?: (id: string) => Rendered;
}

const MAX_DEPTH = 24;

function nodes(value: unknown): CourseNode[] {
  return Array.isArray(value)
    ? value.filter(
        (item): item is CourseNode =>
          typeof item === "object" && item !== null && typeof (item as CourseNode).type === "string",
      )
    : [];
}

const text = (value: unknown): string => (typeof value === "string" ? value : "");

function renderValue(node: CourseNode, options: BlockOptions): Rendered {
  const value = text(node.value);
  if (node.format === "date") return formatDate(value, options.locale);
  const places = typeof node.places === "number" ? node.places : 0;
  return html`<span class="value"
    >${formatDecimal(value, places, options.locale, text(node.unit) || null)}</span
  >`;
}

export function renderInline(value: unknown, options: BlockOptions, depth = 0): Rendered[] {
  if (depth > MAX_DEPTH) return [];
  return nodes(value).map((node) => {
    switch (node.type) {
      case "text":
        return text(node.text);
      case "strong":
        return html`<strong>${renderInline(node.children, options, depth + 1)}</strong>`;
      case "emphasis":
        return html`<em>${renderInline(node.children, options, depth + 1)}</em>`;
      case "line_break":
        return html`<br />`;
      case "value":
        return renderValue(node, options);
      case "field":
        return options.field?.(text(node.id)) ?? nothing;
      default:
        return nothing;
    }
  });
}

/** A fraction, a power or an index, readable aloud in the order it is written. */
function renderFormula(value: unknown, options: BlockOptions, depth = 0): Rendered[] {
  if (depth > MAX_DEPTH) return [];
  const part = (item: unknown) => renderFormula(item, options, depth + 1);
  return nodes(value).map((node) => {
    switch (node.type) {
      case "text":
        return text(node.text);
      case "value":
        return renderValue(node, options);
      case "fraction":
        return html`<span class="fraction"
          ><span>${part(node.top)}</span><span class="over"> / </span
          ><span>${part(node.bottom)}</span></span
        >`;
      case "power":
        return html`<span>${part(node.base)}<sup>${part(node.exponent)}</sup></span>`;
      case "index":
        return html`<span>${part(node.base)}<sub>${part(node.index)}</sub></span>`;
      default:
        return nothing;
    }
  });
}

function renderTable(node: CourseNode, options: BlockOptions, depth: number): Rendered {
  const rows = Array.isArray(node.rows) ? node.rows : [];
  const header = Array.isArray(node.header) ? node.header : [];
  const caption = text(node.caption);
  const fill = rows.some(
    (row) => Array.isArray(row) && row.some((cell) => nodes(cell).some((item) => item.type === "field")),
  );
  const names = header.map((cell) => contentText(nodes(cell), options.locale));
  // Wide tables scroll by themselves, with the keyboard too. One to fill in becomes a
  // list of rows on a phone: an answer must not be typed out of sight.
  return html`<div class="table ${fill ? "fill" : ""}" tabindex="0" role="region" aria-label=${caption || nothing}>
    <table>
      ${caption === "" ? nothing : html`<caption>${caption}</caption>`}
      ${header.length === 0
        ? nothing
        : html`<thead>
            <tr>
              ${header.map(
                (cell) => html`<th scope="col">${renderInline(cell, options, depth + 1)}</th>`,
              )}
            </tr>
          </thead>`}
      <tbody>
        ${rows.map(
          (row) => html`<tr>
            ${(Array.isArray(row) ? row : []).map(
              (cell, column) => html`<td
                class=${isNumberCell(cell) ? "number" : ""}
                data-name=${names[column] || nothing}
                >${renderInline(cell, options, depth + 1)}</td
              >`,
            )}
          </tr>`,
        )}
      </tbody>
    </table>
  </div>`;
}

export interface TwoSidedRow {
  key?: string;
  label: string;
  left?: unknown;
  right?: unknown;
  /** How a row of an answer was read: a sign before it, words after it. */
  sign?: Rendered;
  mark?: Rendered;
}

export interface TwoSidedTable {
  title?: string;
  key_label: string;
  left_label: string;
  right_label: string;
  rows: TwoSidedRow[];
  total?: TwoSidedRow;
}

/** Rows with an amount on one of two sides: one after the other. */
export function renderTwoSidedList(table: TwoSidedTable, options: BlockOptions): Rendered {
  const row = (item: TwoSidedRow) => html`<tr>
    <td>
      ${item.sign ?? nothing}${text(item.key) === "" ? nothing : html`<strong class="value">${text(item.key)}</strong> `}${text(
        item.label,
      )}
      ${item.mark ?? nothing}
    </td>
    <td class="number">${renderInline(item.left, options)}</td>
    <td class="number">${renderInline(item.right, options)}</td>
  </tr>`;
  return html`<div class="table two-sided" tabindex="0" role="region" aria-label=${table.title || nothing}>
    <table>
      ${text(table.title) === "" ? nothing : html`<caption>${text(table.title)}</caption>`}
      <thead>
        <tr>
          <th scope="col">${text(table.key_label)}</th>
          <th scope="col">${text(table.left_label)}</th>
          <th scope="col">${text(table.right_label)}</th>
        </tr>
      </thead>
      <tbody>
        ${table.rows.map(row)}
      </tbody>
      ${table.total === undefined ? nothing : html`<tfoot>${row(table.total)}</tfoot>`}
    </table>
  </div>`;
}

/** The same rows, each side in its own column of a T. */
function renderTwoSidedT(table: TwoSidedTable, options: BlockOptions): Rendered {
  const side = (name: "left" | "right") => html`<div>
    <strong>${text(table[`${name}_label`])}</strong>
    <ul>
      ${table.rows
        .filter((item) => Array.isArray(item[name]))
        .map(
          (item) => html`<li>
            <span>${text(item.key)} ${text(item.label)}</span>
            <span>${renderInline(item[name], options)}</span>
          </li>`,
        )}
    </ul>
    ${table.total === undefined
      ? nothing
      : html`<div class="sum">
          <span>${text(table.total.label)}</span>
          <span>${renderInline(table.total[name], options)}</span>
        </div>`}
  </div>`;
  return html`<figure class="t-shape">
    ${text(table.title) === "" ? nothing : html`<figcaption>${text(table.title)}</figcaption>`}
    <div class="arms">${side("left")}${side("right")}</div>
  </figure>`;
}

function renderTwoSided(node: CourseNode, options: BlockOptions): Rendered {
  if (!Array.isArray(node.rows)) return nothing;
  const table = node as unknown as TwoSidedTable;
  return node.layout === "t" ? renderTwoSidedT(table, options) : renderTwoSidedList(table, options);
}

function isNumberCell(cell: unknown): boolean {
  const items = nodes(cell);
  return items.length === 1 && items[0].type === "value" && items[0].format === "number";
}

function renderDiagramNodes(value: unknown, depth: number): Rendered {
  const items = nodes(value);
  if (items.length === 0 || depth > 6) return nothing;
  return html`<ol>
    ${items.map(
      (item) => html`<li>
        <div>
          <strong>${text(item.label)}</strong>
          ${text(item.detail) === "" ? nothing : html`<span>${text(item.detail)}</span>`}
        </div>
        ${renderDiagramNodes(item.children, depth + 1)}
      </li>`,
    )}
  </ol>`;
}

function renderBlock(node: CourseNode, options: BlockOptions, depth: number): Rendered {
  if (depth > MAX_DEPTH) return nothing;
  switch (node.type) {
    case "paragraph":
      return html`<p>${renderInline(node.children, options, depth + 1)}</p>`;
    case "heading": {
      const content = renderInline(node.children, options, depth + 1);
      if (node.level === 2) return html`<h2>${content}</h2>`;
      return node.level === 3 ? html`<h3>${content}</h3>` : html`<h4>${content}</h4>`;
    }
    case "list": {
      const items = (Array.isArray(node.items) ? node.items : []).map(
        (item) => html`<li>${renderInline(item, options, depth + 1)}</li>`,
      );
      return node.ordered === true ? html`<ol>${items}</ol>` : html`<ul>${items}</ul>`;
    }
    case "table":
      return renderTable(node, options, depth);
    case "two_sided":
      return renderTwoSided(node, options);
    case "callout":
      return html`<aside class="callout ${text(node.tone)}">
        ${text(node.title) === "" ? nothing : html`<strong>${text(node.title)}</strong>`}
        ${renderBlocks(node.children, options, depth + 1)}
      </aside>`;
    case "image":
      return html`<figure>
        <ll-asset-image asset-id=${text(node.asset_id)} .alt=${text(node.alt)}></ll-asset-image>
        ${text(node.caption) === "" ? nothing : html`<figcaption>${text(node.caption)}</figcaption>`}
      </figure>`;
    case "formula":
      return html`<p class="formula">${renderFormula(node.children, options)}</p>`;
    case "diagram":
      return html`<figure class="diagram ${node.layout === "tree" ? "tree" : "steps"}">
        ${renderDiagramNodes(node.nodes, 1)}
        ${text(node.caption) === "" ? nothing : html`<figcaption>${text(node.caption)}</figcaption>`}
      </figure>`;
    default:
      return nothing;
  }
}

export function renderBlocks(value: unknown, options: BlockOptions, depth = 0): Rendered[] {
  return nodes(value).map((node) => renderBlock(node, options, depth));
}

export const courseBlockStyles = css`
  .course {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--ll-space-3);
    line-height: 1.55;
    overflow-wrap: anywhere;
  }

  .course p,
  .course h2,
  .course h3,
  .course h4,
  .course figure,
  .course ol,
  .course ul {
    margin: 0;
  }

  .course ol,
  .course ul {
    display: grid;
    gap: var(--ll-space-1, 4px);
    padding-inline-start: 1.5em;
  }

  .course .value {
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }

  .course .table {
    max-width: 100%;
    overflow-x: auto;
  }

  .course table {
    width: 100%;
    border-collapse: collapse;
    overflow-wrap: normal;
  }

  .course caption,
  .course figcaption {
    padding-block: 6px;
    color: var(--ll-muted);
    font-size: var(--ll-text-small);
    text-align: start;
  }

  .course th,
  .course td {
    padding: 8px 10px;
    border: 1px solid var(--ll-line);
    text-align: start;
    vertical-align: top;
  }

  .course th {
    background: var(--ll-raised);
  }

  .course td.number {
    text-align: end;
  }

  @media (max-width: 480px) {
    .course .fill table,
    .course .fill tbody,
    .course .fill tr {
      display: block;
    }

    .course .fill thead {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
    }

    .course .fill tr {
      padding-block: var(--ll-space-2);
      border-top: 1px solid var(--ll-line);
    }

    .course .fill td {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--ll-space-3);
      padding: 3px 0;
      border: 0;
    }

    .course .fill td:empty {
      display: none;
    }

    .course .fill td[data-name]:not(:first-child)::before {
      content: attr(data-name);
      color: var(--ll-muted);
      font-size: var(--ll-text-small);
    }

    .course .fill td:first-child {
      font-weight: 700;
    }
  }

  .course .callout {
    display: grid;
    gap: var(--ll-space-2);
    padding: var(--ll-space-3) var(--ll-space-4);
    border: 1px solid var(--ll-line);
    border-inline-start: 4px solid var(--ll-lamp);
    border-radius: var(--ll-radius-control);
    background: var(--ll-raised);
  }

  .course .callout.warning {
    border-inline-start-color: var(--ll-ko);
  }

  .course .two-sided td.number {
    white-space: nowrap;
  }

  .course .two-sided td:first-child {
    width: 60%;
  }

  .course tfoot td {
    border-top-width: 2px;
    font-weight: 700;
  }

  .course .t-shape figcaption {
    padding-block-end: 6px;
    border-bottom: 2px solid var(--ll-text);
    color: var(--ll-text);
    font-weight: 700;
    text-align: center;
  }

  .course .arms {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .course .arms > div {
    display: grid;
    grid-template-rows: auto 1fr auto;
    gap: 6px;
    padding: 8px 10px;
  }

  .course .arms > div + div {
    border-inline-start: 2px solid var(--ll-text);
  }

  .course .arms ul {
    align-content: start;
    padding: 0;
    list-style: none;
  }

  .course .arms li,
  .course .arms .sum {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    column-gap: var(--ll-space-2);
  }

  .course .arms .sum {
    border-top: 1px solid var(--ll-line);
    font-weight: 700;
  }

  .course .formula {
    overflow-x: auto;
    font-size: var(--ll-text-lead);
  }

  .course .fraction {
    display: inline-grid;
    justify-items: center;
    vertical-align: middle;
  }

  .course .fraction > :first-child {
    border-bottom: 1px solid currentcolor;
  }

  .course .fraction .over {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }

  .course .diagram ol {
    padding: 0;
    list-style: none;
  }

  .course .diagram ol ol {
    margin-block-start: var(--ll-space-2);
    margin-inline-start: var(--ll-space-3);
    padding-inline-start: var(--ll-space-3);
    border-inline-start: 2px solid var(--ll-line);
  }

  .course .diagram li > div {
    display: grid;
    padding: 8px 12px;
    border: 1px solid var(--ll-line);
    border-radius: var(--ll-radius-control);
    background: var(--ll-raised);
  }

  .course .diagram.steps li + li::before {
    content: "↓" / "";
    display: block;
    text-align: center;
    color: var(--ll-muted);
  }
`;
