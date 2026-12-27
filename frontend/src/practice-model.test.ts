import { describe, expect, it } from "vitest";

import { drawingRun, maskedWord, scriptOf } from "./practice-model";
import type { DrawableCharacter } from "./protocol";

const character = (value: string, seen: boolean): DrawableCharacter => ({
  character: value,
  language: "ja",
  stroke_count: 1,
  seen,
  words: [],
});

describe("drawing run", () => {
  it("uses the characters already met, ten at most", () => {
    const met = [..."あいうえおかきくけこさし"].map((value) => character(value, true));
    const run = drawingRun([...met, character("日", false)], () => 0.5);
    expect(run).toHaveLength(10);
    expect(run.every((entry) => entry.seen)).toBe(true);
    expect(new Set(run).size).toBe(10);
  });

  it("starts with the first characters for a beginner", () => {
    const fresh = [..."あいう"].map((value) => character(value, false));
    expect(drawingRun(fresh).map((entry) => entry.character)).toEqual(["あ", "い", "う"]);
  });
});

describe("clue", () => {
  it("names the script, because か and カ share a reading", () => {
    expect([..."かカ日a"].map(scriptOf)).toEqual(["Hira", "Kana", "Hani", null]);
  });

  it("hides the asked character inside its word only", () => {
    expect(maskedWord("日本", "本")).toBe("日＿");
    expect(maskedWord("本", "本")).toBeNull();
  });
});
