import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import {
  VEILLEUSE_DARK,
  VEILLEUSE_LIGHT,
  themeStyles,
  type ColorToken,
  type SchemeTokens,
} from "./theme";

function luminance(hex: string): number {
  const channels = [1, 3, 5].map((start) => {
    const value = Number.parseInt(hex.slice(start, start + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrast(first: string, second: string): number {
  const [low, high] = [luminance(first), luminance(second)].sort((a, b) => a - b);
  return (high + 0.05) / (low + 0.05);
}

const BACKGROUNDS: ColorToken[] = ["ground", "surface", "raised"];
const TEXTS: ColorToken[] = ["text", "muted", "lamp-text", "ok", "ko"];
const PAIRS: [ColorToken, ColorToken][] = [
  ["on-lamp", "lamp"],
  ["ok", "ok-bg"],
  ["ko", "ko-bg"],
  ["text", "ko-bg"],
  ["glyph", "raised"],
  ["glyph", "lit-top"],
];

describe.each<[string, SchemeTokens]>([
  ["light", VEILLEUSE_LIGHT],
  ["dark", VEILLEUSE_DARK],
])("Veilleuse %s", (_name, tokens) => {
  it("keeps text at WCAG AA contrast", () => {
    const pairs = [
      ...TEXTS.flatMap((text) =>
        BACKGROUNDS.map((background): [ColorToken, ColorToken] => [text, background]),
      ),
      ...PAIRS,
    ];
    for (const [text, background] of pairs) {
      expect(
        contrast(tokens[text], tokens[background]),
        `${text} on ${background}`,
      ).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("keeps control edges and progress ticks at 3:1", () => {
    for (const background of BACKGROUNDS) {
      for (const mark of ["edge", "tick"] as const) {
        expect(
          contrast(tokens[mark], tokens[background]),
          `${mark} on ${background}`,
        ).toBeGreaterThanOrEqual(3);
      }
    }
  });
});

it("gives every card state its own colour, visible on a card", () => {
  for (const tokens of [VEILLEUSE_LIGHT, VEILLEUSE_DARK]) {
    const states = (["learning", "review", "relearning", "leech"] as const).map(
      (name) => tokens[`srs-${name}`],
    );
    expect(new Set([...states, tokens["srs-new"]]).size).toBe(5);
    for (const color of states) {
      expect(contrast(color, tokens.surface), color).toBeGreaterThanOrEqual(3);
    }
  }
});

it("honours a forced scheme and reduced motion", () => {
  expect(themeStyles.cssText).toContain(':host(:not([data-scheme="light"]))');
  expect(themeStyles.cssText).toContain(':host([data-scheme="dark"])');
  expect(themeStyles.cssText).toContain("prefers-reduced-motion: reduce");
});

it("reads no Home Assistant theme variable anywhere", () => {
  const source = new URL("./", import.meta.url);
  for (const name of readdirSync(source)) {
    if (!name.endsWith(".ts") || name.endsWith(".test.ts")) continue;
    const text = readFileSync(new URL(name, source), "utf8");
    const foreign = [...text.matchAll(/var\(\s*(--[\w-]+)/g)]
      .map((match) => match[1])
      // A variable the file sets itself is local, not inherited from the page.
      .filter((variable) => !variable.startsWith("--ll-") && !text.includes(`${variable}:`));
    expect(foreign, name).toEqual([]);
  }
});
