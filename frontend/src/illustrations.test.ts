import { describe, expect, it } from "vitest";

import { ILLUSTRATED, pictogramUrl, pictureOf } from "./illustrations";
import pictograms from "./pictograms.json";

const ja = (text: string) => ({ text, language: "ja" });

describe("illustrations", () => {
  it("finds the picture of a word on either side of a card", () => {
    expect(pictureOf(ja("山"))).toBe("⛰️");
    expect(pictureOf(ja("つき"), ja("月"))).toBe("🌙");
    expect(pictureOf({ text: "tree", language: "en" }, ja("木"))).toBe("🌳");
  });

  it("never illustrates kana alone, nor another language", () => {
    expect(pictureOf(ja("き"))).toBeUndefined();
    expect(pictureOf({ text: "山", language: "zh" })).toBeUndefined();
    expect(pictureOf({ text: null, language: null })).toBeUndefined();
  });

  it("shows a verb with a pictogram, served next to the bundle", () => {
    expect(pictureOf(ja("食べる"))).toBe("eat-to.webp");
    const panel = "https://ha.local/locklearn_static/locklearn-panel.js?v=1";
    expect(pictogramUrl("eat-to.webp", panel)).toBe(
      `https://ha.local/locklearn_static/pictograms/eat-to.webp?v=${pictograms.release}`,
    );
    expect(pictogramUrl("🌳", panel)).toBeUndefined();
  });

  it("lists each word once", () => {
    const words = Object.values(pictograms.words).flat();
    expect(new Set(words).size).toBe(words.length);
    const emoji = [...ILLUSTRATED.values()].filter((picture) => !picture.endsWith(".webp"));
    expect(emoji.length + words.length).toBe(ILLUSTRATED.size);
  });

  it("lists clean words that contain a kanji, and only emoji or pictograms", () => {
    expect(ILLUSTRATED.size).toBeGreaterThan(500);
    for (const [word, picture] of ILLUSTRATED) {
      expect(word, word).toMatch(/\p{Script=Han}/u);
      if (/^[A-Za-z0-9-]+\.webp$/.test(picture)) continue;
      expect(picture, word).toMatch(
        /^(\p{Extended_Pictographic}|\p{Emoji_Component}|\p{Regional_Indicator}|\u200d|\ufe0f|\u20e3)+$/u,
      );
    }
  });

  it("illustrates the words of the bundled starter Pack", () => {
    const starter = [..."山水火木月日人本", "日本", "学生", "先生", "学校", "大学", "大人"];
    for (const word of [...starter, "今日", "明日", "昨日", "入口", "出口"]) {
      expect(ILLUSTRATED.has(word), word).toBe(true);
    }
  });
});
