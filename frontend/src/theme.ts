import { css, unsafeCSS, type CSSResult } from "lit";

/**
 * LockLearn design tokens (ADR-0059). A theme is one set of values per scheme;
 * components read `--ll-*` only, never Home Assistant theme variables.
 */
export type SchemeTokens = Readonly<Record<ColorToken, string>>;

export type ColorToken =
  | "ground"
  | "surface"
  | "raised"
  | "line"
  | "edge"
  | "text"
  | "muted"
  | "lamp"
  | "on-lamp"
  | "lamp-text"
  | "glyph"
  | "tick"
  | "tick-off"
  | "ok"
  | "ok-bg"
  | "ko"
  | "ko-bg"
  | "scrim"
  | "shadow"
  | "lit-edge"
  | "lit-top"
  | "lit-shadow"
  | "srs-new"
  | "srs-learning"
  | "srs-review"
  | "srs-relearning"
  | "srs-leech";

export const VEILLEUSE_LIGHT: SchemeTokens = {
  ground: "#dfe9eb",
  surface: "#eff5f5",
  raised: "#ffffff",
  line: "#bfcfd3",
  edge: "#66808b",
  text: "#0b1f28",
  muted: "#46606b",
  lamp: "#ffb84d",
  "on-lamp": "#1f1503",
  "lamp-text": "#7f4c00",
  glyph: "#0b1f28",
  tick: "#bd6e00",
  "tick-off": "#b4c6cb",
  ok: "#0b6540",
  "ok-bg": "#d3eedf",
  ko: "#a8301c",
  "ko-bg": "#fadfd9",
  scrim: "rgb(11 31 40 / 45%)",
  shadow: "0 12px 36px rgb(11 31 40 / 20%)",
  "lit-edge": "#ffffff",
  "lit-top": "#ffffff",
  "lit-shadow": "0 14px 54px rgb(11 31 40 / 20%)",
  // Card states in charts, checked for colour blindness in this order.
  "srs-new": "#8fa4ac",
  "srs-learning": "#2f68cf",
  "srs-review": "#14876a",
  "srs-relearning": "#cf4a35",
  "srs-leech": "#8e44ad",
};

export const VEILLEUSE_DARK: SchemeTokens = {
  ground: "#08141b",
  surface: "#0f1f29",
  raised: "#182c38",
  line: "#26404f",
  edge: "#62808e",
  text: "#e8f0f3",
  muted: "#9db2bc",
  lamp: "#ffc267",
  "on-lamp": "#1f1503",
  "lamp-text": "#ffc267",
  glyph: "#ffeac9",
  tick: "#ffc267",
  "tick-off": "#2b4555",
  ok: "#7adda8",
  "ok-bg": "#12352f",
  ko: "#ff9c8a",
  "ko-bg": "#3a2427",
  scrim: "rgb(0 0 0 / 60%)",
  shadow: "0 12px 36px rgb(0 0 0 / 45%)",
  "lit-edge": "#7c6844",
  "lit-top": "#2c3a3e",
  "lit-shadow": "0 14px 54px rgb(255 194 103 / 15%)",
  "srs-new": "#55707e",
  "srs-learning": "#5c92ee",
  "srs-review": "#2fa98c",
  "srs-relearning": "#e8705c",
  "srs-leech": "#b57be0",
};

function declarations(scheme: "light" | "dark", tokens: SchemeTokens): CSSResult {
  const colors = Object.entries(tokens).map(([name, value]) => `--ll-${name}: ${value};`);
  // Constant values from this file only, never user or dataset content.
  return unsafeCSS(`color-scheme: ${scheme}; ${colors.join(" ")}`);
}

/** Applied to an entry point host; the values inherit into every shadow root. */
export const themeStyles = css`
  :host {
    ${declarations("light", VEILLEUSE_LIGHT)}
    --ll-font-ui: system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans", sans-serif;
    --ll-font-display: "LockLearn Display", var(--ll-font-ui);
    --ll-text-hero: 2.125rem;
    --ll-text-title: 1.5rem;
    --ll-text-lead: 1.125rem;
    --ll-text-body: 1rem;
    --ll-text-small: 0.875rem;
    --ll-text-tiny: 0.78125rem;
    --ll-space-1: 4px;
    --ll-space-2: 8px;
    --ll-space-3: 12px;
    --ll-space-4: 16px;
    --ll-space-5: 24px;
    --ll-space-6: 32px;
    --ll-radius-control: 12px;
    --ll-radius-card: 18px;
    --ll-radius-lit: 28px;
    --ll-radius-pill: 99px;
    --ll-motion-fast: 180ms;
    --ll-motion-enter: 280ms;
    --ll-motion-reward: 700ms;
    --ll-motion-flight: 900ms;
    --ll-motion-party: 2600ms;
    --ll-press-scale: 0.98;
    --ll-ease: cubic-bezier(0.2, 0.8, 0.2, 1);
    --ll-focus-width: 3px;
  }

  @media (prefers-color-scheme: dark) {
    :host(:not([data-scheme="light"])) {
      ${declarations("dark", VEILLEUSE_DARK)}
    }
  }

  :host([data-scheme="dark"]) {
    ${declarations("dark", VEILLEUSE_DARK)}
  }

  @media (prefers-reduced-motion: reduce) {
    :host {
      --ll-motion-fast: 0ms;
      --ll-motion-enter: 0ms;
      --ll-motion-reward: 0ms;
      --ll-motion-flight: 0ms;
      --ll-motion-party: 0ms;
      --ll-press-scale: 1;
    }
  }
`;
