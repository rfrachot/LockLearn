import { describe, expect, it } from "vitest";

import { kanaToRomaji, romajiToHiragana } from "./japanese-input";
import type { ReadingAidState } from "./protocol";
import { kanaToKnow, readingChoice, readingOf } from "./reading-aid";

const state = (change: Partial<ReadingAidState> = {}): ReadingAidState => ({
  aid: "auto",
  fluent_kana: [],
  readings: { 山: [{ text: "山", reading: "やま" }], 食べる: [{ text: "食", reading: "た" }, { text: "べる" }] },
  ...change,
});

describe("romaji", () => {
  it.each([
    ["やま", "yama"], ["がっこう", "gakkou"], ["しゃしん", "shashin"], ["マッチ", "matchi"],
    ["コーヒー", "koohii"], ["きんようび", "kin'youbi"], ["つづく", "tsuzuku"], ["ちゃ", "cha"],
    ["じゅう", "juu"], ["ひゃく", "hyaku"], ["こんにちは", "konnichiwa"], ["ご飯", undefined],
    ["", undefined], ["パーティー", "paatii"], ["さんねん", "sannen"],
  ])("writes %s as %s", (kana, romaji) => {
    expect(kanaToRomaji(kana)).toBe(romaji);
  });

  it("can be typed back", () => {
    for (const kana of ["がっこう", "しゃしん", "たべる", "ひゃく", "りょこう"]) {
      expect(romajiToHiragana(kanaToRomaji(kana)!)).toBe(kana);
    }
  });
});

describe("readingOf", () => {
  it("shows kana above and romaji below by default", () => {
    const reading = readingOf("食べる", "ja", state(), "fr");
    expect(reading.segments).toEqual([{ text: "食", reading: "た" }, { text: "べる", reading: null }]);
    expect(reading.romaji).toBe("taberu");
    expect(readingOf("テレビ", "ja", state(), "fr").romaji).toBe("terebi");
  });

  it("drops romaji only when every kana of the word is known", () => {
    expect(readingOf("山", "ja", state({ fluent_kana: ["や"] })).romaji).toBe("yama");
    const learned = readingOf("山", "ja", state({ fluent_kana: ["や", "ま"] }));
    expect(learned.romaji).toBeNull();
    expect(learned.segments).not.toBeNull();
    expect(readingOf("山", "ja", state({ aid: "both", fluent_kana: ["や", "ま"] })).romaji).toBe("yama");
  });

  it("follows the choice of the Profile", () => {
    expect(readingOf("山", "ja", state({ aid: "kana" })).romaji).toBeNull();
    expect(readingOf("山", "ja", state({ aid: "romaji" }))).toEqual({ segments: null, romaji: "yama" });
  });

  it("never gives the answer away", () => {
    expect(readingOf("山", "ja", state(), "ja")).toEqual({ segments: null, romaji: null });
    expect(readingOf("あ", "ja", state(), "ja-Latn").romaji).toBeNull();
    // Reading aloud やま does not tell which kanji it is.
    expect(readingOf("やま", "ja", state(), "ja").romaji).toBe("yama");
  });

  it("leaves other texts and unknown readings alone", () => {
    expect(readingOf("montagne", "fr", state()).romaji).toBeNull();
    expect(readingOf("川", "ja", state())).toEqual({ segments: null, romaji: null });
    expect(readingOf("山", "ja", undefined)).toEqual({ segments: null, romaji: null });
  });

  it("asks for the plain sign of a voiced or small kana", () => {
    expect(kanaToKnow("がっこう")).toEqual(["か", "つ", "こ", "う"]);
    expect(kanaToKnow("パーティー")).toEqual(["ハ", "テ", "イ"]);
  });

  it("reads the choice of a Profile", () => {
    expect(readingChoice({ learning_preferences: { reading_aid: "kana" } })).toBe("kana");
    expect(readingChoice({ learning_preferences: { reading_aid: "odd" } })).toBe("auto");
    expect(readingChoice(undefined)).toBe("auto");
  });
});
