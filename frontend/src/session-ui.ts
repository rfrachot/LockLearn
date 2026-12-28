import { css, html, nothing, type TemplateResult } from "lit";

import "./design-system";
import { contentRendererStyles, interactiveAccessibilityStyles } from "./content-renderer";
import type { TranslationKey, UiLanguage } from "./i18n";
import { ICONS } from "./icons";
import { pictogramUrl } from "./illustrations";
import type {
  AvailabilityBlocker,
  ConcernedCardsFilter,
  DashboardTrack,
  SessionState,
} from "./protocol";

/** Parts shared by the Learn, Quiz and Exam screens (UX-R.4). */

export type Translate = (
  key: TranslationKey,
  values?: Record<string, string | number>,
) => string;

export function fillText(text: string, values: Record<string, string | number> = {}): string {
  return Object.entries(values).reduce(
    (result, [name, value]) => result.replace(`{${name}}`, () => String(value)),
    text,
  );
}

/** French puts a no-break space before a colon. */
export function labelled(label: string, locale: UiLanguage): string {
  return `${label}${locale === "fr" ? "\u00a0:" : ":"}`;
}

/** Text written in a known language: gets its font and its pronunciation. */
export function contentText(text: string, language: string | null | undefined): TemplateResult {
  return html`<span class="content-block" lang=${language || nothing}>${text}</span>`;
}

/** An emoji or a pictogram (ADR-0066), at the size of the text around it. */
export function pictureContent(picture: string): TemplateResult {
  const url = pictogramUrl(picture);
  return url === undefined
    ? html`${picture}`
    : html`<img class="pictogram" src=${url} alt="" width="128" height="128" />`;
}

/** Asks the browser to keep a pictogram ready. */
export function preloadPicture(picture: string): void {
  const url = pictogramUrl(picture);
  if (url !== undefined) new Image().src = url;
}

/** A picture says nothing that the texts next to it do not: screen readers skip it. */
export function renderPicture(picture: string | undefined): TemplateResult | typeof nothing {
  return picture === undefined
    ? nothing
    : html`<div class="picture" aria-hidden="true">${pictureContent(picture)}</div>`;
}

/** "Japanese", "hiragana"… or an empty string when the browser does not know. */
export function displayName(
  kind: "language" | "script",
  code: string | null | undefined,
  locale: UiLanguage,
): string {
  if (!code) return "";
  try {
    return new Intl.DisplayNames([locale], { type: kind, fallback: "none" }).of(code) ?? "";
  } catch {
    return "";
  }
}

/** Minutes only when they help; the day as soon as it is not today. */
export function dueText(
  value: string | null | undefined,
  locale: UiLanguage,
  inAbout: string,
  timeZone?: string,
  now = Date.now(),
): string {
  if (!value) return "";
  const due = new Date(value);
  if (Number.isNaN(due.getTime())) return "";
  const minutes = Math.max(1, Math.ceil((due.getTime() - now) / 60_000));
  const day = new Intl.DateTimeFormat("en-CA", { dateStyle: "short", timeZone });
  const sameDay = day.format(due) === day.format(new Date(now));
  const time = new Intl.DateTimeFormat(locale, {
    ...(sameDay ? {} : { weekday: "long", day: "numeric", month: "long" }),
    hour: "2-digit",
    minute: "2-digit",
    timeZone,
  }).format(due);
  return due.getTime() > now && minutes <= 90 ? `${time} · ${inAbout} ${minutes} min` : time;
}

/**
 * "Name · Japanese → Japanese (Latin)": never a bare language code. A Track without
 * direction shows the one language it is studied in.
 */
export function trackLabel(track: DashboardTrack, locale: UiLanguage): string {
  const name = (code: string) => displayName("language", code, locale) || code;
  const languages = [track.source_language, track.target_language].filter(
    (code): code is string => code !== null && code !== "",
  );
  return [track.name, languages.map(name).join(" → ")].filter(Boolean).join(" · ");
}

export interface SessionProgress {
  done: number;
  started: number;
  total: number;
}

/**
 * Progress in cards, not in questions. Learning asks the same card again and adds
 * a question each time: counting questions would move the total under the eyes.
 */
export function sessionProgress(session: SessionState): SessionProgress {
  const cards = new Map<string, { answered: number; asked: number }>();
  for (const item of session.items) {
    const card = cards.get(item.card_key) ?? { answered: 0, asked: 0 };
    card.asked += 1;
    if (item.status === "answered") card.answered += 1;
    cards.set(item.card_key, card);
  }
  const all = [...cards.values()];
  const done = all.filter((card) => card.answered === card.asked).length;
  const started = all.filter((card) => card.answered > 0).length - done;
  return { done, started, total: all.length };
}

/** Leave button, filament and count: what stays on screen during a session. */
export function renderCockpit(options: {
  progress: SessionProgress;
  progressLabel: string;
  leaveLabel: string;
  onLeave?: () => void;
  disabled?: boolean;
}): TemplateResult {
  return html`<div class="cockpit">
    ${options.onLeave === undefined
      ? nothing
      : html`<button
          class="leave"
          aria-label=${options.leaveLabel}
          @click=${options.onLeave}
          ?disabled=${options.disabled ?? false}
        >
          ${ICONS.close}
        </button>`}
    <ll-progress
      .value=${options.progress.done}
      .started=${options.progress.started}
      .max=${options.progress.total}
      .label=${options.progressLabel}
    ></ll-progress>
    <span class="count">${options.progress.done} / ${options.progress.total}</span>
  </div>`;
}

/** End of a session: the full filament and a short burst of light. */
export function renderCelebration(): TemplateResult {
  return html`<div class="celebration" aria-hidden="true">
    ${Array.from({ length: 12 }, (_unused, index) => html`<i style="--turn: ${index * 30}deg"></i>`)}
    <span>${ICONS.check}</span>
  </div>`;
}

/** For records and faultless sessions. Outside any card, so that nothing clips it. */
export function renderConfetti(): TemplateResult {
  // Spread without randomness: a new render must not move pieces that are falling.
  return html`<div class="confetti" aria-hidden="true">
    ${Array.from(
      { length: 80 },
      (_unused, index) => html`<i
        class="tint-${index % 4}"
        style="left: ${(index * 61.8) % 100}%; --delay: ${(index * 37) % 100}; --drift: ${((index * 53) % 90) - 45}px; --spin: ${360 + ((index * 97) % 540)}deg"
      ></i>`,
    )}
  </div>`;
}

/** A small burst around a success that is not the end of anything. */
export function renderSparks(): TemplateResult {
  return html`<span class="sparks" aria-hidden="true">
    ${Array.from({ length: 8 }, (_unused, index) => html`<i style="--turn: ${index * 45}deg"></i>`)}
  </span>`;
}

export interface SessionChoice<Value extends string> {
  value: Value;
  label: string;
  disabled?: boolean;
}

/** Native radio buttons: arrow keys and screen readers work without any code. */
export function renderChoices<Value extends string>(options: {
  name: string;
  legend: string;
  choices: ReadonlyArray<SessionChoice<Value>>;
  value: Value;
  onChange: (value: Value) => void;
  disabled?: boolean;
}): TemplateResult {
  return html`<fieldset class="choice-group" ?disabled=${options.disabled ?? false}>
    <legend>${options.legend}</legend>
    <div class="choice-list">
      ${options.choices.map(
        (choice) => html`<label class="choice">
          <input
            type="radio"
            name=${options.name}
            value=${choice.value}
            .checked=${choice.value === options.value}
            ?disabled=${choice.disabled ?? false}
            @change=${() => options.onChange(choice.value)}
          />
          <span>${choice.label}</span>
        </label>`,
      )}
    </div>
  </fieldset>`;
}

const BLOCKER_TEXTS: Partial<Record<string, readonly [TranslationKey, TranslationKey]>> = {
  scheduled_step: ["blocker.step", "blocker.stepBody"],
  known_already_verification: ["blocker.known", "blocker.knownBody"],
  new_quota: ["blocker.quota", "blocker.quotaBody"],
  sibling_gap: ["blocker.similar", "blocker.similarBody"],
  confusable_gap: ["blocker.similar", "blocker.similarBody"],
  buried: ["blocker.buried", "blocker.buriedBody"],
  prerequisite: ["blocker.prerequisite", "blocker.prerequisiteBody"],
  suspended: ["blocker.suspended", "blocker.suspendedBody"],
};

export function blockerFilter(code: string): ConcernedCardsFilter {
  if (code === "known_already_verification") return "known_pending";
  if (code === "suspended") return "suspended";
  if (code === "buried") return "buried";
  if (code === "prerequisite") return "prerequisite_support";
  return "current_waiting_context";
}

/** Why some cards are not offered now, with a way to see each group of cards. */
export function renderBlockers(options: {
  t: Translate;
  blockers: readonly AvailabilityBlocker[];
  due: (value: string | null) => string;
  onView: (filter: ConcernedCardsFilter) => void;
  disabled?: boolean;
}): TemplateResult | typeof nothing {
  if (options.blockers.length === 0) return nothing;
  return html`<h3>${options.t("learn.conditionsTitle")}</h3>
    <ul class="blockers">
      ${options.blockers.map((blocker) => {
        const [title, body] = BLOCKER_TEXTS[blocker.code] ?? ["blocker.other", "blocker.otherBody"];
        const due = options.due(blocker.until_utc);
        return html`<li>
          <div>
            <strong>${options.t(title)}</strong>
            <p class="muted">
              ${options.t(body, { n: blocker.count })}${due === "" ? nothing : html` ${due}`}
            </p>
          </div>
          <ll-button
            variant="quiet"
            @click=${() => options.onView(blockerFilter(blocker.code))}
            ?disabled=${options.disabled ?? false}
            >${options.t("learn.viewCards")}</ll-button
          >
        </li>`;
      })}
    </ul>`;
}

export const sessionStyles = css`
  ${contentRendererStyles}
  ${interactiveAccessibilityStyles}

  :host {
    display: block;
    box-sizing: border-box;
    min-width: 0;
    max-width: 720px;
    margin-inline: auto;
    color: var(--ll-text);
    font-family: var(--ll-font-ui);
  }

  .stack,
  .setup,
  .question,
  .details-body {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--ll-space-4);
  }

  .stack {
    gap: var(--ll-space-5);
  }

  h1,
  h2,
  h3,
  p,
  dl,
  dd {
    margin: 0;
    overflow-wrap: anywhere;
  }

  h1 {
    color: var(--ll-muted);
    font: 700 var(--ll-text-lead) / 1.3 var(--ll-font-display);
  }

  h2 {
    font: 700 var(--ll-text-title) / 1.25 var(--ll-font-display);
  }

  h3 {
    font: 700 var(--ll-text-body) / 1.4 var(--ll-font-ui);
  }

  p {
    line-height: 1.5;
  }

  .muted {
    color: var(--ll-muted);
    font-size: var(--ll-text-small);
    line-height: 1.5;
  }

  .field {
    display: grid;
    gap: 6px;
    min-width: 0;
    color: var(--ll-muted);
    font-size: var(--ll-text-small);
  }

  select,
  textarea,
  input:not([type="radio"], [type="checkbox"]) {
    box-sizing: border-box;
    width: 100%;
    min-width: 0;
    min-height: 48px;
    padding: 10px 12px;
    border: 1px solid var(--ll-edge);
    border-radius: var(--ll-radius-control);
    color: var(--ll-text);
    background: var(--ll-raised);
    font: inherit;
    font-size: var(--ll-text-body);
  }

  textarea {
    min-height: 82px;
    resize: vertical;
  }

  input[type="radio"],
  input[type="checkbox"] {
    flex: none;
    width: 20px;
    height: 20px;
    margin: 0;
    accent-color: var(--ll-lamp);
  }

  .choice-group {
    min-width: 0;
    margin: 0;
    padding: 0;
    border: 0;
  }

  .choice-group legend {
    margin-bottom: 6px;
    padding: 0;
    color: var(--ll-muted);
    font-size: var(--ll-text-small);
  }

  .choice-list {
    display: flex;
    flex-wrap: wrap;
    gap: var(--ll-space-2);
  }

  .choice {
    display: inline-flex;
    align-items: center;
    gap: var(--ll-space-2);
    box-sizing: border-box;
    min-height: 44px;
    padding: 6px 14px;
    border: 1px solid var(--ll-edge);
    border-radius: var(--ll-radius-control);
    background: var(--ll-raised);
    cursor: pointer;
  }

  .choice:has(input:checked) {
    border-color: var(--ll-lamp-text);
  }

  .choice:has(input:disabled) {
    opacity: 0.55;
    cursor: default;
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--ll-space-3);
  }

  details {
    border-top: 1px solid var(--ll-line);
    padding-top: var(--ll-space-2);
  }

  summary {
    display: flex;
    align-items: center;
    gap: var(--ll-space-2);
    min-height: 44px;
    border-radius: var(--ll-radius-control);
    color: var(--ll-lamp-text);
    font-weight: 700;
    cursor: pointer;
    list-style: none;
  }

  summary::-webkit-details-marker {
    display: none;
  }

  summary::before {
    content: "›";
    transition: transform var(--ll-motion-fast);
  }

  details[open] > summary::before {
    transform: rotate(90deg);
  }

  summary:focus-visible {
    outline: var(--ll-focus-width) solid var(--ll-lamp-text);
    outline-offset: 2px;
  }

  .details-body {
    padding: var(--ll-space-2) 0;
  }

  dl {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: var(--ll-space-2) var(--ll-space-4);
  }

  dt {
    color: var(--ll-muted);
  }

  dd {
    font-weight: 700;
    text-align: end;
  }

  .blockers {
    display: grid;
    gap: var(--ll-space-3);
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .blockers li {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--ll-space-2);
  }

  .blockers li > div {
    flex: 1 1 220px;
    min-width: 0;
  }

  .notice,
  .error {
    display: grid;
    gap: var(--ll-space-2);
    justify-items: start;
    padding: var(--ll-space-3) var(--ll-space-4);
    border: 1px solid var(--ll-line);
    border-radius: var(--ll-radius-control);
    background: var(--ll-raised);
    line-height: 1.5;
  }

  .error {
    border-color: var(--ll-ko);
    color: var(--ll-ko);
  }

  .cockpit {
    display: flex;
    align-items: center;
    gap: var(--ll-space-3);
  }

  .cockpit ll-progress {
    flex: 1;
    min-width: 0;
  }

  .count {
    flex: none;
    font-variant-numeric: tabular-nums;
    font-weight: 700;
  }

  .leave {
    display: grid;
    flex: none;
    place-items: center;
    width: 44px;
    height: 44px;
    padding: 0;
    border: 0;
    border-radius: var(--ll-radius-control);
    color: var(--ll-muted);
    background: transparent;
    cursor: pointer;
  }

  .leave:hover {
    color: var(--ll-text);
    background: var(--ll-raised);
  }

  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: var(--ll-space-2);
  }

  /* Two classes: the minimum size of learned languages must not win here. */
  .prompt,
  .content-block.primary-content {
    font-size: clamp(1.75rem, 7vw, 3.25rem);
    line-height: 1.3;
    text-align: center;
    overflow-wrap: anywhere;
  }

  .prompt {
    display: grid;
    min-height: 96px;
    place-items: center;
  }

  .options {
    display: grid;
    gap: var(--ll-space-3);
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .option {
    display: flex;
    align-items: center;
    gap: var(--ll-space-2);
    box-sizing: border-box;
    width: 100%;
    min-height: 54px;
    padding: 10px 16px;
    border: 1px solid var(--ll-edge);
    border-radius: var(--ll-radius-control);
    color: var(--ll-text);
    background: var(--ll-raised);
    font: inherit;
    text-align: start;
    overflow-wrap: anywhere;
  }

  button.option {
    cursor: pointer;
  }

  /* Touch screens keep the last button touched "hovered", even on the next question. */
  @media (hover: hover) {
    button.option:hover:not(:disabled) {
      border-color: var(--ll-lamp-text);
    }
  }

  button.option:disabled {
    opacity: 0.55;
    cursor: default;
  }

  .option small {
    margin-inline-start: auto;
    font-size: var(--ll-text-small);
    font-weight: 700;
  }

  .option.good {
    border-color: var(--ll-ok);
    color: var(--ll-ok);
    background: var(--ll-ok-bg);
  }

  .option.bad {
    border-color: var(--ll-ko);
    color: var(--ll-ko);
    background: var(--ll-ko-bg);
  }

  .option.rest {
    color: var(--ll-muted);
    background: transparent;
  }

  /* One card replaces another: the new one comes from the side of what follows. */
  .enter {
    animation: enter var(--ll-motion-enter) var(--ll-ease) backwards;
  }

  .answer,
  .verdict {
    animation: reveal var(--ll-motion-enter) var(--ll-ease) backwards;
  }

  .option.good {
    animation: glow var(--ll-motion-reward) var(--ll-ease);
  }

  .option.bad {
    animation: shake calc(var(--ll-motion-reward) * 0.6) ease-in-out;
  }

  .celebration {
    position: relative;
    display: grid;
    place-items: center;
    justify-self: center;
    width: 112px;
    height: 112px;
  }

  .celebration span {
    display: grid;
    place-items: center;
    width: 56px;
    height: 56px;
    border-radius: 50%;
    color: var(--ll-on-lamp);
    background: var(--ll-lamp);
    animation: pop var(--ll-motion-reward) var(--ll-ease) backwards;
  }

  .celebration i {
    position: absolute;
    width: 6px;
    height: 16px;
    border-radius: 3px;
    background: var(--ll-tick);
    transform: rotate(var(--turn)) translateY(-44px);
    animation: ray var(--ll-motion-reward) var(--ll-ease) backwards;
  }

  .picture {
    justify-self: center;
    width: fit-content;
    margin-inline: auto;
    font: 400 5rem/1.2 "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif;
    text-align: center;
    white-space: nowrap;
    animation: pop var(--ll-motion-reward) var(--ll-ease) backwards;
  }

  /* Black outlines: they need a light ground in the dark theme too. */
  .pictogram {
    display: block;
    box-sizing: border-box;
    width: 1.6em;
    height: 1.6em;
    padding: 0.08em;
    border-radius: 0.16em;
    background: #fff;
    object-fit: contain;
  }

  .picture.small {
    font-size: 1.75rem;
    margin: 0;
  }

  /* A second ring leaves the first one: the light spreads. */
  .celebration::before,
  .celebration::after {
    content: "";
    position: absolute;
    width: 56px;
    height: 56px;
    border: 2px solid var(--ll-lamp);
    border-radius: 50%;
    opacity: 0;
    animation: ripple calc(var(--ll-motion-party) * 0.5) var(--ll-ease);
  }

  .celebration::after {
    animation-delay: calc(var(--ll-motion-party) * 0.12);
  }

  .confetti {
    position: fixed;
    inset: 0;
    z-index: 5;
    overflow: hidden;
    pointer-events: none;
  }

  .confetti i {
    position: absolute;
    top: -20px;
    width: 9px;
    height: 15px;
    border-radius: 2px;
    background: var(--ll-lamp);
    opacity: 0;
    animation: fall var(--ll-motion-party) linear
      calc(var(--delay) * var(--ll-motion-party) / 200);
  }

  .confetti .tint-1 {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: var(--ll-ok);
  }

  .confetti .tint-2 {
    background: var(--ll-tick);
  }

  .confetti .tint-3 {
    width: 7px;
    height: 18px;
    background: var(--ll-srs-leech);
  }

  .sparks {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    pointer-events: none;
  }

  .sparks i {
    grid-area: 1 / 1;
    width: 5px;
    height: 12px;
    border-radius: 3px;
    background: var(--ll-tick);
    opacity: 0;
    animation: spark var(--ll-motion-reward) var(--ll-ease);
  }

  .success {
    position: relative;
    display: inline-grid;
    place-items: center;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    color: var(--ll-surface);
    background: var(--ll-ok);
    animation: pop calc(var(--ll-motion-reward) * 0.6) var(--ll-ease) backwards;
  }

  .streak {
    justify-self: center;
    padding: var(--ll-space-1) var(--ll-space-4);
    border-radius: var(--ll-radius-pill);
    color: var(--ll-on-lamp);
    background: var(--ll-lamp);
    font: 700 var(--ll-text-body) / 1.5 var(--ll-font-display);
    animation: pop var(--ll-motion-reward) var(--ll-ease) backwards;
  }

  @keyframes ripple {
    from {
      opacity: 0.9;
    }
    to {
      opacity: 0;
      transform: scale(3.2);
    }
  }

  @keyframes fall {
    0% {
      opacity: 1;
    }
    75% {
      opacity: 1;
    }
    100% {
      opacity: 0;
      transform: translate(var(--drift), 100vh) rotate(var(--spin)) rotateX(var(--spin));
    }
  }

  @keyframes spark {
    from {
      opacity: 1;
      transform: rotate(var(--turn)) translateY(-10px) scaleY(0.4);
    }
    to {
      opacity: 0;
      transform: rotate(var(--turn)) translateY(-46px);
    }
  }

  @keyframes enter {
    from {
      opacity: 0;
      transform: translateX(28px);
    }
  }

  @keyframes reveal {
    from {
      opacity: 0;
      transform: translateY(12px);
    }
  }

  @keyframes glow {
    0% {
      box-shadow: 0 0 0 0 var(--ll-ok);
    }
    40% {
      transform: scale(1.025);
      box-shadow: 0 0 0 5px color-mix(in srgb, var(--ll-ok) 45%, transparent);
    }
    100% {
      box-shadow: 0 0 0 14px transparent;
    }
  }

  @keyframes shake {
    20%,
    60% {
      transform: translateX(-7px);
    }
    40%,
    80% {
      transform: translateX(7px);
    }
  }

  @keyframes pop {
    from {
      opacity: 0;
      transform: scale(0.3);
    }
    60% {
      transform: scale(1.15);
    }
  }

  @keyframes ray {
    from {
      opacity: 0;
      transform: rotate(var(--turn)) translateY(-16px) scaleY(0.2);
    }
  }

  @media (max-width: 600px) {
    .actions {
      align-items: stretch;
      flex-direction: column;
    }
  }
`;
