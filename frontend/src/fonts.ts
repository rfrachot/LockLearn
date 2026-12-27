import { unsafeCSS } from "lit";

import { FONT_MANIFEST } from "./font-manifest";

interface FontSlice {
  readonly file: string;
  readonly unicodeRange: string;
}

interface LearnedLanguageFont {
  /** Primary BCP 47 language subtag of the content. */
  readonly lang: string;
  readonly family: string;
  readonly slices: readonly FontSlice[];
  /** System fonts, used for every character outside the bundled slices. */
  readonly fallback: string;
}

const DISPLAY_FAMILY = "LockLearn Display";

/** One entry per learned language; nothing else in the core depends on it. */
export const LEARNED_LANGUAGE_FONTS: readonly LearnedLanguageFont[] = [
  {
    lang: "ja",
    family: "LockLearn Japanese",
    slices: FONT_MANIFEST.ja,
    fallback:
      '"Hiragino Sans", "Hiragino Kaku Gothic ProN", "Yu Gothic", "YuGothic", ' +
      '"Noto Sans CJK JP", "Noto Sans JP", Meiryo, sans-serif',
  },
];

// Constant values from this file only, never user or dataset content.
export const learnedLanguageStyles = unsafeCSS(
  LEARNED_LANGUAGE_FONTS.map(
    ({ lang, family, fallback }) =>
      `.content-block:lang(${lang}) { font-family: "${family}", ${fallback}; }`,
  ).join("\n"),
);

/** Fonts are static files next to the bundle, so they never leave the origin. */
export function fontUrl(file: string, moduleUrl: string): string {
  return new URL(`fonts/${file}`, moduleUrl).href;
}

const installed = new WeakSet<FontFaceSet>();

/**
 * Font faces must be registered on the document: a shadow root cannot declare
 * them. Private family names keep them from affecting Home Assistant, and the
 * browser downloads a slice only when a character of its range is displayed.
 */
export function installFonts(
  target: Document = document,
  moduleUrl: string = import.meta.url,
): void {
  if (typeof FontFace === "undefined" || installed.has(target.fonts)) return;
  installed.add(target.fonts);
  const add = (family: string, slice: FontSlice, weight: string) =>
    target.fonts.add(
      new FontFace(family, `url("${fontUrl(slice.file, moduleUrl)}") format("woff2")`, {
        display: "swap",
        unicodeRange: slice.unicodeRange,
        weight,
      }),
    );
  for (const slice of FONT_MANIFEST.display) add(DISPLAY_FAMILY, slice, "300 900");
  for (const { family, slices } of LEARNED_LANGUAGE_FONTS) {
    for (const slice of slices) add(family, slice, "400");
  }
}
