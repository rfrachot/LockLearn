import { describe, expect, it } from "vitest";

import { translate, type TranslationKey } from "./i18n";
import { blockAt, lessonPractice, readValidity, sharePosition, validityText } from "./lesson-model";
import type { ContentValidity, LessonCard } from "./protocol";

const say = (language: "en" | "fr") => (key: TranslationKey, values: Record<string, string | number> = {}) =>
  Object.entries(values).reduce(
    (text, [name, value]) => text.replace(`{${name}}`, String(value)),
    translate(language, key),
  );

const period = (changes: Partial<ContentValidity>): ContentValidity => ({
  status: "current",
  valid_from: null,
  valid_until: null,
  edition: null,
  ...changes,
});

const card = (card_key: string, state: string, next_due_at_utc: string | null = null): LessonCard => ({
  card_key,
  state,
  next_due_at_utc,
  title: card_key,
  content_type: "notion",
});

describe("period of a content", () => {
  it("says the edition and the date that matters", () => {
    expect(
      validityText(
        period({ edition: "2026", valid_from: "2026-01-01", valid_until: "2026-12-31" }),
        "en",
        say("en"),
      ),
    ).toBe("Edition 2026 · valid until December 31, 2026");
    expect(
      validityText(period({ status: "ended", valid_until: "2025-12-31" }), "fr", say("fr")),
    ).toBe("terminé le 31 décembre 2025");
    expect(
      validityText(period({ status: "upcoming", valid_from: "2027-01-01" }), "en", say("en")),
    ).toBe("starts on January 1, 2027");
    expect(validityText(undefined, "en", say("en"))).toBe("");
  });

  it("reads only a period", () => {
    expect(readValidity(period({}))).toBeDefined();
    expect(readValidity("2026")).toBeUndefined();
    expect(readValidity(null)).toBeUndefined();
  });
});

describe("cards of a section", () => {
  const now = Date.parse("2026-12-28T12:00:00Z");
  const past = "2026-12-28T11:00:00Z";
  const later = "2026-12-29T11:00:00Z";

  it("learns first, then reviews what is due", () => {
    expect(lessonPractice([card("a", "new"), card("b", "review", past)], now)).toEqual({
      mode: "learn",
      cardKeys: ["a"],
    });
    expect(
      lessonPractice([card("a", "learning", later), card("b", "review", past)], now),
    ).toEqual({ mode: "quiz", cardKeys: ["b"] });
  });

  it("offers nothing before the time", () => {
    expect(lessonPractice([card("a", "learning", later), card("b", "review", later)], now)).toBeUndefined();
    expect(lessonPractice([], now)).toBeUndefined();
  });
});

describe("place in a section", () => {
  it("comes back to the same block", () => {
    for (const count of [2, 5, 17]) {
      for (let index = 0; index < count; index += 1) {
        expect(blockAt(sharePosition(index, count), count)).toBe(index);
      }
    }
    expect(sharePosition(0, 1)).toBe(0);
    expect(blockAt(1, 3)).toBe(2);
    expect(blockAt(0.5, 0)).toBe(0);
  });
});
