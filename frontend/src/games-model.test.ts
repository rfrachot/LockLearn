import { describe, expect, it } from "vitest";

import {
  gameItems,
  gamesFor,
  itemsOf,
  formatTime,
  nextItem,
  pickDistinct,
  secondsFor,
  twinPairs,
  typedMatches,
  type GameItem,
} from "./games-model";
import { romajiToHiragana } from "./japanese-input";
import type { PracticeCard } from "./protocol";

const text = (value: string, language = "ja") => ({ text: value, language, script: null });
const item = (sign: string, clue: string, groups: string[] = []): GameItem => ({
  id: sign,
  kind: "sign",
  sign: text(sign),
  clue: text(clue, /^[a-z]+$/.test(clue) ? "ja-Latn" : "ja"),
  groups,
  cards: [`card-${sign}`],
});
const card = (id: string, prompt: string, answer: string): PracticeCard => ({
  card_key: `${id}-${prompt}`,
  learning_item_id: id,
  content_type: "vocabulary",
  prompt: text(prompt),
  answer: text(answer),
  seen: true,
  confusable_group_ids: [],
});

describe("game items", () => {
  it("keeps one item for both directions, with the sign first", () => {
    const items = gameItems([
      card("a", "a", "あ"),
      card("a", "あ", "a"),
      card("yama", "やま", "山"),
    ]);
    expect(items.map((entry) => [entry.sign.text, entry.clue.text])).toEqual([
      ["あ", "a"],
      ["山", "やま"],
    ]);
  });

  it("never shows two signs with the same reading", () => {
    const picked = pickDistinct([item("か", "ka"), item("カ", "ka"), item("き", "ki")], 3);
    expect(picked.map((entry) => entry.clue.text).sort()).toEqual(["ka", "ki"]);
  });
});

describe("games for each kind of card", () => {
  const signs = gameItems([card("yama", "山", "やま")]);
  const words = gameItems([
    { ...card("cat", "cat", "chat"), prompt: text("cat", "en"), answer: text("chat", "fr") },
  ]);
  const asked = (id: string, prompt: string, answer: string) => ({
    ...card(id, prompt, answer),
    prompt: text(prompt, "en"),
    answer: text(answer, "en"),
  });
  const questions = gameItems([
    asked("a", "What does a level check?", "A flat surface"),
    asked("b", "A sharp edge", "What makes a clean cut?"),
  ]);

  it("keeps the games of signs away from questions, and the other way round", () => {
    expect(gamesFor(signs)).toEqual(["karuta", "pictures", "twins", "typing"]);
    expect(gamesFor(words)).toEqual(["karuta", "pictures", "typing"]);
    expect(gamesFor(questions)).toEqual(["answers"]);
    expect(gamesFor([])).toEqual([]);
    expect(itemsOf("karuta", [...signs, ...questions])).toEqual(signs);
    expect(itemsOf("answers", [...signs, ...questions])).toEqual(questions);
  });

  it("calls the question and shows the answers, whatever the direction of the card", () => {
    expect(questions.map((entry) => entry.sign.text)).toEqual(["A flat surface", "A sharp edge"]);
  });

  it("leaves out an answer too long for the mat", () => {
    expect(itemsOf("answers", gameItems([asked("c", "Why?", "word ".repeat(40))]))).toEqual([]);
  });
});

describe("twins", () => {
  it("prefers signs that look alike", () => {
    const pairs = twinPairs([item("シ", "shi"), item("ツ", "tsu"), item("ア", "a")]);
    expect(pairs.map((pair) => pair.map((entry) => entry.sign.text))).toEqual([["シ", "ツ"]]);
  });

  it("uses the groups of the Pack, and any pair when nothing looks alike", () => {
    expect(twinPairs([item("火", "ひ", ["g"]), item("川", "かわ", ["g"]), item("本", "ほん")])).toHaveLength(1);
    expect(twinPairs([item("あ", "a"), item("し", "shi")])).toHaveLength(1);
    expect(twinPairs([item("か", "ka"), item("カ", "ka")])).toHaveLength(0);
  });
});

describe("typing", () => {
  it("reads kana from a Latin keyboard", () => {
    expect(["gakkou", "nihon", "kyou", "onna", "sensei", "ryokan", "hon"].map(romajiToHiragana)).toEqual([
      "がっこう", "にほん", "きょう", "おんな", "せんせい", "りょかん", "ほん",
    ]);
  });

  it("accepts both romanisations and real kana, not another reading", () => {
    expect(["shi", "si", "SHI ", "し"].every((typed) => typedMatches(typed, item("し", "shi")))).toBe(true);
    expect(["がっこう", "gakkou", "ガッコウ"].every((typed) => typedMatches(typed, item("学校", "がっこう")))).toBe(true);
    expect(typedMatches("tsu", item("し", "shi"))).toBe(false);
    expect(typedMatches("", item("し", "shi"))).toBe(false);
  });

  it("does not bend other languages", () => {
    const word = { ...item("水", "eau"), clue: text("eau", "fr") };
    expect(typedMatches("Eau", word)).toBe(true);
    expect(typedMatches("えあう", word)).toBe(false);
  });
});

describe("rhythm", () => {
  it("gets faster down to a floor, and leaves children more time", () => {
    expect(secondsFor("twins", 0, false)).toBe(4.5);
    expect(secondsFor("twins", 500, false)).toBe(1.5);
    expect(secondsFor("twins", 0, true)).toBe(6.75);
  });

  it("writes a time to beat in the language of the reader", () => {
    expect(formatTime(42.34, "fr")).toBe("42,3\u00a0s");
    expect(formatTime(65.3, "en")).toBe("1:05.3");
    expect(formatTime(59.96, "en")).toBe("1:00.0");
  });

  it("brings missed items back sooner, never twice in a row", () => {
    const items = [item("あ", "a"), item("い", "i"), item("う", "u")];
    const misses = new Map([["い", 2]]);
    const asked = Array.from({ length: 10 }, (_unused, step) =>
      nextItem(items, misses, undefined, () => step / 10).id,
    );
    expect(asked.filter((id) => id === "い").length).toBeGreaterThan(6);
    expect(nextItem(items, misses, "い", () => 0.5).id).not.toBe("い");
  });
});
