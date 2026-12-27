import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { FONT_MANIFEST } from "./font-manifest";
import { fontUrl, learnedLanguageStyles } from "./fonts";

const fontRoot = new URL("../../custom_components/locklearn/frontend/fonts/", import.meta.url);
const contentRoot = new URL("../../datasets/src/", import.meta.url);

function covers(unicodeRange: string, codepoint: number): boolean {
  return unicodeRange.split(", ").some((span) => {
    const [first, last] = span.slice(2).split("-").map((value) => Number.parseInt(value, 16));
    return codepoint >= first && codepoint <= (last ?? first);
  });
}

describe("bundled fonts", () => {
  it("ships exactly the files of the manifest, with their licences", () => {
    const expected = Object.values(FONT_MANIFEST).flatMap((slices) =>
      slices.map((slice) => slice.file as string),
    );
    expect(readdirSync(fontRoot).sort()).toEqual(
      [...expected, "Figtree-OFL.txt", "KleeOne-OFL.txt"].sort(),
    );
  });

  it("covers every kana and kanji of the published content", () => {
    const text = readdirSync(contentRoot)
      .filter((name) => name.endsWith(".jsonl"))
      .map((name) => readFileSync(new URL(name, contentRoot), "utf8"))
      .join("");
    const characters = new Set(text.match(/[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/gu));
    expect(characters.size).toBeGreaterThan(0);
    const missing = [...characters].filter(
      (character) =>
        !FONT_MANIFEST.ja.some((slice) => covers(slice.unicodeRange, character.codePointAt(0)!)),
    );
    expect(missing).toEqual([]);
  });

  it("covers the accents of the French interface", () => {
    for (const character of "ÀÂÇÉÈÊËÎÏÔŒÙÛÜàâçéèêëîïôœùûü’«»…") {
      expect(
        covers(FONT_MANIFEST.display[0].unicodeRange, character.codePointAt(0)!),
        character,
      ).toBe(true);
    }
  });

  it("resolves files next to the bundle and keeps a system fallback", () => {
    expect(fontUrl("a.woff2", "https://ha.local/locklearn_static/locklearn-panel.js?v=1")).toBe(
      "https://ha.local/locklearn_static/fonts/a.woff2",
    );
    expect(learnedLanguageStyles.cssText).toContain('"Noto Sans CJK JP"');
  });
});
