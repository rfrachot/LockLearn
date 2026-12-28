import { css, html, nothing, type TemplateResult } from "lit";
import { repeat } from "lit/directives/repeat.js";

import { renderInline } from "./course-blocks";
import {
  contentText,
  formatDecimal,
  isNumberValue,
  type AnswerGroup,
  type ExerciseField,
  type FieldItem,
} from "./exercise-model";
import type { UiLanguage } from "./i18n";
import { ICONS } from "./icons";
import type { Translate } from "./session-ui";

/** Draws each kind of answer: what the learner fills, then what was answered. */

type Rendered = TemplateResult | string | typeof nothing;

export interface FieldContext {
  locale: UiLanguage;
  t: Translate;
  answers: Record<string, unknown>;
  /** Entries marked in a reconciliation, not put together yet. */
  marked: Record<string, AnswerGroup>;
  unread: readonly string[];
  disabled: boolean;
  setAnswer: (id: string, value: unknown) => void;
  setMarked: (id: string, value: AnswerGroup) => void;
  /** Gives the focus back after a move. */
  focus: (selector: string) => void;
}

const FORM = "exercise-form";
const ids = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];

const show = (item: FieldItem, ctx: FieldContext) =>
  renderInline(item.content, { locale: ctx.locale });

// --- to fill -------------------------------------------------------------------

function renderTyped(field: ExerciseField, ctx: FieldContext): TemplateResult {
  const unread = ctx.unread.includes(field.id);
  const number = field.type === "number";
  const value = ctx.answers[field.id];
  return html`<span class="with-unit">
    <input
      id=${`field-${field.id}`}
      form=${FORM}
      type="text"
      inputmode=${number ? "decimal" : "text"}
      autocomplete="off"
      autocapitalize="off"
      maxlength=${number ? nothing : 500}
      .value=${typeof value === "string" ? value : ""}
      ?disabled=${ctx.disabled}
      aria-label=${field.placed === true ? field.label : nothing}
      aria-invalid=${unread ? "true" : "false"}
      aria-describedby=${unread ? `help-${field.id}` : nothing}
      @input=${(event: Event) =>
        ctx.setAnswer(field.id, (event.currentTarget as HTMLInputElement).value)}
    />
    ${field.unit ? html`<span>${field.unit}</span>` : nothing}
  </span>`;
}

function renderSelect(options: {
  id: string;
  label?: string;
  labelledBy?: string;
  items: readonly FieldItem[];
  value: string;
  ctx: FieldContext;
  onChange: (value: string) => void;
}): TemplateResult {
  const { ctx } = options;
  return html`<select
    id=${options.id}
    form=${FORM}
    aria-label=${options.label ?? nothing}
    aria-labelledby=${options.labelledBy ?? nothing}
    ?disabled=${ctx.disabled}
    @change=${(event: Event) => options.onChange((event.currentTarget as HTMLSelectElement).value)}
  >
    <option value="" ?selected=${options.value === ""} lang=${ctx.locale}>
      ${ctx.t("exercise.choose")}
    </option>
    ${options.items.map(
      (item) => html`<option value=${item.id} ?selected=${options.value === item.id}>
        ${contentText(item.content, ctx.locale)}
      </option>`,
    )}
  </select>`;
}

function renderMarks(
  field: ExerciseField,
  items: readonly FieldItem[],
  ctx: FieldContext,
  single: boolean,
): TemplateResult {
  const chosen = ids(ctx.answers[field.id]);
  return html`<div class="marks">
    ${items.map(
      (item, index) => html`<label class="choice">
        <input
          id=${index === 0 ? `field-${field.id}` : nothing}
          type=${single ? "radio" : "checkbox"}
          name=${`field-${field.id}`}
          .checked=${chosen.includes(item.id)}
          @change=${(event: Event) => {
            const checked = (event.currentTarget as HTMLInputElement).checked;
            const others = single ? [] : chosen.filter((id) => id !== item.id);
            ctx.setAnswer(field.id, checked ? [...others, item.id] : others);
          }}
        />
        <span>${show(item, ctx)}</span>
      </label>`,
    )}
  </div>`;
}

function renderMatch(field: ExerciseField, ctx: FieldContext): TemplateResult {
  const pairs = (ctx.answers[field.id] ?? {}) as Record<string, string>;
  return html`<ul class="pairs">
    ${(field.left ?? []).map(
      (item, index) => html`<li>
        <span id=${`side-${field.id}-${item.id}`}>${show(item, ctx)}</span>
        ${renderSelect({
          id: index === 0 ? `field-${field.id}` : `field-${field.id}-${item.id}`,
          labelledBy: `side-${field.id}-${item.id}`,
          items: field.right ?? [],
          value: pairs[item.id] ?? "",
          ctx,
          onChange: (value) => {
            const { [item.id]: _old, ...others } = pairs;
            ctx.setAnswer(field.id, value === "" ? others : { ...others, [item.id]: value });
          },
        })}
      </li>`,
    )}
  </ul>`;
}

function renderOrder(field: ExerciseField, ctx: FieldContext): TemplateResult {
  const items = field.items ?? [];
  const answer = ids(ctx.answers[field.id]);
  const order = answer.length === items.length ? answer : items.map((item) => item.id);
  const move = (place: number, by: -1 | 1) => {
    const next = [...order];
    const [id] = next.splice(place, 1);
    next.splice(place + by, 0, id);
    ctx.setAnswer(field.id, next);
    const end = by === -1 ? 0 : order.length - 1;
    const side = place + by === end ? -by : by;
    ctx.focus(`#move-${field.id}-${id}-${side === -1 ? "up" : "down"}`);
  };
  return html`<ol class="sortable">
    ${repeat(
      order,
      (id) => id,
      (id, place) => {
        const item = items.find((entry) => entry.id === id);
        if (item === undefined) return nothing;
        const name = contentText(item.content, ctx.locale);
        const button = (by: -1 | 1) => html`<button
          type="button"
          id=${`move-${field.id}-${id}-${by === -1 ? "up" : "down"}`}
          aria-label=${ctx.t(by === -1 ? "exercise.moveUp" : "exercise.moveDown", { item: name })}
          ?disabled=${place + by < 0 || place + by >= order.length}
          @click=${() => move(place, by)}
        >
          <span aria-hidden="true">${by === -1 ? "↑" : "↓"}</span>
        </button>`;
        return html`<li>
          <span class="place">${place + 1}</span>
          <span class="content">${show(item, ctx)}</span>
          ${button(-1)}${button(1)}
        </li>`;
      },
    )}
  </ol>`;
}

const NO_MARK: AnswerGroup = { left: [], right: [] };
const SIDES = ["left", "right"] as const;

/** Adds the entries marked but not put together yet: they were meant to be. */
export function withMarked(
  answers: Record<string, unknown>,
  marked: Record<string, AnswerGroup>,
): Record<string, unknown> {
  const all = { ...answers };
  for (const [id, group] of Object.entries(marked)) {
    if (group.left.length > 0 && group.right.length > 0) {
      all[id] = [...((all[id] as AnswerGroup[] | undefined) ?? []), group];
    }
  }
  return all;
}

function renderReconcile(field: ExerciseField, ctx: FieldContext): TemplateResult {
  const groups = (ctx.answers[field.id] ?? []) as AnswerGroup[];
  const marked = ctx.marked[field.id] ?? NO_MARK;
  const ready = marked.left.length > 0 && marked.right.length > 0;
  return html`<div class="sides">
      ${SIDES.map((side) => {
        const free = (field[side] ?? []).filter(
          (item) => !groups.some((group) => group[side].includes(item.id)),
        );
        return html`<div role="group" aria-labelledby=${`${side}-${field.id}`}>
          <strong id=${`${side}-${field.id}`}
            >${side === "left" ? field.left_label : field.right_label}</strong
          >
          <div class="marks">
            ${free.map(
              (item) => html`<label class="choice">
                <input
                  type="checkbox"
                  .checked=${marked[side].includes(item.id)}
                  @change=${(event: Event) => {
                    const others = marked[side].filter((id) => id !== item.id);
                    ctx.setMarked(field.id, {
                      ...marked,
                      [side]: (event.currentTarget as HTMLInputElement).checked
                        ? [...others, item.id]
                        : others,
                    });
                  }}
                />
                <span>${show(item, ctx)}</span>
              </label>`,
            )}
          </div>
        </div>`;
      })}
    </div>
    <ll-button
      id=${`field-${field.id}`}
      lang=${ctx.locale}
      ?disabled=${!ready || ctx.disabled}
      @click=${() => {
        ctx.setAnswer(field.id, [...groups, marked]);
        ctx.setMarked(field.id, NO_MARK);
      }}
      >${ctx.t("exercise.group")}</ll-button
    >
    ${groups.length === 0
      ? nothing
      : html`<ul class="groups" aria-label=${ctx.t("exercise.groups")}>
          ${groups.map(
            (group) => html`<li>
              <span>${renderGroup(field, group, ctx)}</span>
              <ll-button
                variant="quiet"
                lang=${ctx.locale}
                ?disabled=${ctx.disabled}
                @click=${() =>
                  ctx.setAnswer(
                    field.id,
                    groups.filter((other) => other !== group),
                  )}
                >${ctx.t("exercise.ungroup")}</ll-button
              >
            </li>`,
          )}
        </ul>`}`;
}

/** The control alone, for a sentence or a cell. */
export function renderPlaced(field: ExerciseField, ctx: FieldContext): Rendered {
  if (field.type !== "choice") return renderTyped(field, ctx);
  return renderSelect({
    id: `field-${field.id}`,
    label: field.label,
    items: field.options ?? [],
    value: ids(ctx.answers[field.id])[0] ?? "",
    ctx,
    onChange: (value) => ctx.setAnswer(field.id, value === "" ? [] : [value]),
  });
}

export function renderUnread(field: ExerciseField, ctx: FieldContext): Rendered {
  if (!ctx.unread.includes(field.id)) return nothing;
  return html`<p class="unread" id=${`help-${field.id}`} role="alert" lang=${ctx.locale}>
    ${field.placed === true ? html`<strong>${field.label}</strong> ` : nothing}
    ${ctx.t(field.type === "number" ? "exercise.unreadNumber" : "exercise.unread")}
  </p>`;
}

/** A field under the statement, with its question. */
export function renderField(field: ExerciseField, ctx: FieldContext): Rendered {
  if (field.type === "number" || field.type === "text") {
    return html`<div class="entry">
      <label for=${`field-${field.id}`}>${field.label}</label>
      ${renderTyped(field, ctx)} ${renderUnread(field, ctx)}
    </div>`;
  }
  const control = () => {
    switch (field.type) {
      case "choice":
        return renderMarks(field, field.options ?? [], ctx, field.multiple !== true);
      case "spot_error":
        return renderMarks(field, field.lines ?? [], ctx, false);
      case "match":
        return renderMatch(field, ctx);
      case "order":
        return renderOrder(field, ctx);
      case "reconcile":
        return renderReconcile(field, ctx);
      default:
        return undefined;
    }
  };
  const drawn = control();
  if (drawn === undefined) {
    // A Pack made for a newer version: say so rather than hide a question.
    return html`<p class="unread" lang=${ctx.locale}>${ctx.t("exercise.unknownField")}</p>`;
  }
  return html`<fieldset class="entry choice-group" ?disabled=${ctx.disabled}>
    <legend>${field.label}</legend>
    ${drawn} ${renderUnread(field, ctx)}
  </fieldset>`;
}

// --- answered ------------------------------------------------------------------

function renderGroup(field: ExerciseField, group: AnswerGroup, ctx: FieldContext): Rendered {
  const side = (name: "left" | "right") =>
    group[name].map((id, index) => {
      const item = field[name]?.find((entry) => entry.id === id);
      return html`${index === 0 ? "" : " + "}${item === undefined ? "?" : show(item, ctx)}`;
    });
  return html`${side("left")} ↔ ${side("right")}`;
}

function renderSign(right: boolean, ctx: FieldContext): TemplateResult {
  return html`<span
    class="sign ${right ? "ok" : "ko"}"
    role="img"
    aria-label=${ctx.t(right ? "exercise.status.correct" : "exercise.status.wrong")}
    >${right ? ICONS.check : ICONS.close}</span
  >`;
}

interface ShownAnswer {
  type?: string;
  text?: string;
  ids?: string[];
  pairs?: Record<string, string>;
  groups?: AnswerGroup[];
}

/**
 * What was answered or expected, in words. With `expected`, each part of the answer
 * says whether it is right.
 */
export function renderAnswer(
  field: ExerciseField,
  value: unknown,
  ctx: FieldContext,
  expected?: unknown,
): Rendered {
  if (isNumberValue(value)) {
    return html`<span class="value"
      >${formatDecimal(value.value, value.places, ctx.locale, value.unit)}</span
    >`;
  }
  if (typeof value !== "object" || value === null) return nothing;
  const answer = value as ShownAnswer;
  const right = expected as ShownAnswer | undefined;
  if (answer.type === "text") return answer.text ?? "";
  if (answer.type === "pairs") {
    return html`<ul class="plain">
      ${(field.left ?? [])
        .filter((item) => answer.pairs?.[item.id] !== undefined)
        .map((item) => {
          const chosen = answer.pairs?.[item.id];
          const other = field.right?.find((entry) => entry.id === chosen);
          return html`<li>
            ${show(item, ctx)} → ${other === undefined ? "?" : show(other, ctx)}
            ${right === undefined ? nothing : renderSign(right.pairs?.[item.id] === chosen, ctx)}
          </li>`;
        })}
    </ul>`;
  }
  if (answer.type === "groups") {
    return html`<ul class="plain">
      ${(answer.groups ?? []).map((group) => html`<li>${renderGroup(field, group, ctx)}</li>`)}
    </ul>`;
  }
  if (answer.type === "items") {
    const all = field.options ?? field.lines ?? field.items ?? [];
    const shown = ids(answer.ids).map((id) => all.find((item) => item.id === id));
    if (field.placed === true && shown[0] !== undefined) return html`${show(shown[0], ctx)}`;
    const entries = shown.map((item) =>
      item === undefined
        ? nothing
        : html`<li>
            ${show(item, ctx)}
            ${right === undefined || field.type === "order"
              ? nothing
              : renderSign(right.ids?.includes(item.id) === true, ctx)}
          </li>`,
    );
    return field.type === "order"
      ? html`<ol class="plain">${entries}</ol>`
      : html`<ul class="plain">${entries}</ul>`;
  }
  return nothing;
}

export const exerciseFieldStyles = css`
  .entry {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 6px;
    min-width: 0;
  }

  .entry > label {
    color: var(--ll-muted);
    font-size: var(--ll-text-small);
  }

  .entry > .with-unit {
    max-width: 22rem;
  }

  .with-unit {
    display: flex;
    align-items: center;
    gap: var(--ll-space-2);
  }

  .with-unit > span {
    flex: none;
    white-space: nowrap;
  }

  .with-unit input {
    font-variant-numeric: tabular-nums;
  }

  .with-unit input[aria-invalid="true"] {
    border-color: var(--ll-ko);
  }

  /* Inside a sentence or a table. */
  .course .with-unit {
    display: inline-flex;
  }

  .course .with-unit input {
    width: 7.5rem;
  }

  .course p .with-unit,
  .course p select {
    margin: 2px 4px;
    vertical-align: middle;
  }

  .course p select {
    width: auto;
    max-width: 100%;
  }

  .unread {
    color: var(--ll-ko);
    font-size: var(--ll-text-small);
  }

  .marks {
    display: grid;
    gap: var(--ll-space-2);
  }

  .marks .choice {
    display: flex;
    overflow-wrap: anywhere;
  }

  .pairs,
  .sortable,
  .groups,
  .plain {
    display: grid;
    gap: var(--ll-space-2);
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .plain {
    gap: 2px;
  }

  ol.plain {
    padding-inline-start: 1.5em;
    list-style: decimal;
  }

  .pairs li {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    align-items: center;
    gap: var(--ll-space-3);
  }

  .sortable li,
  .groups li {
    display: flex;
    align-items: center;
    gap: var(--ll-space-2);
    min-height: 44px;
    padding: 4px 6px 4px 14px;
    border: 1px solid var(--ll-edge);
    border-radius: var(--ll-radius-control);
    background: var(--ll-raised);
  }

  .sortable .content,
  .groups li > span {
    flex: 1;
    min-width: 0;
    overflow-wrap: anywhere;
  }

  .place {
    color: var(--ll-muted);
    font-variant-numeric: tabular-nums;
  }

  .sortable button {
    width: 44px;
    height: 44px;
    border: 1px solid var(--ll-edge);
    border-radius: var(--ll-radius-control);
    color: var(--ll-text);
    background: var(--ll-surface);
    font: inherit;
    cursor: pointer;
  }

  .sortable button:disabled {
    opacity: 0.35;
    cursor: default;
  }

  .sides {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--ll-space-3);
  }

  .sides > div {
    display: grid;
    align-content: start;
    gap: var(--ll-space-2);
  }

  .sign svg {
    width: 16px;
    height: 16px;
    vertical-align: middle;
  }

  .ok {
    color: var(--ll-ok);
  }

  .ko {
    color: var(--ll-ko);
  }
`;
