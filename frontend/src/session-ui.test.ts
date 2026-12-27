import { describe, expect, it } from "vitest";

import type { QuizFeedback, QuizQuestionPayload, SessionState } from "./protocol";
import { optionOutcome, quizInstruction } from "./quiz-model";
import { blockerFilter, displayName, dueText, fillText, sessionProgress } from "./session-ui";

const payload: QuizQuestionPayload = {
  format: "free_text",
  prompt_text: "駅",
  context_hint: null,
  options: [],
  idk_available: true,
  reportable: true,
  hint_blocks: [],
  content_type: "vocabulary",
};

describe("session progress", () => {
  const progress = (...items: [string, string][]) =>
    sessionProgress({
      items: items.map(([card_key, status]) => ({ card_key, status })),
    } as unknown as SessionState);

  it("counts cards, so that asking one again does not move the total", () => {
    expect(progress(["a", "answered"], ["b", "pending"])).toEqual({ done: 1, started: 0, total: 2 });
    expect(progress(["a", "answered"], ["b", "pending"], ["a", "pending"])).toEqual({
      done: 0,
      started: 1,
      total: 2,
    });
  });

  it("is full once every question is answered", () => {
    expect(progress(["a", "answered"], ["b", "answered"], ["a", "answered"])).toEqual({
      done: 2,
      started: 0,
      total: 2,
    });
  });
});

describe("question instruction", () => {
  it("names the script of a typed reading", () => {
    expect(
      quizInstruction({ ...payload, answer_role: "reading", answer_script: "Hira" }),
    ).toEqual({ key: "quiz.askTypeReading", script: "Hira" });
  });

  it("names the language of any other typed answer", () => {
    expect(quizInstruction({ ...payload, answer_role: "meaning", answer_language: "fr" })).toEqual({
      key: "quiz.askTypeIn",
      language: "fr",
    });
  });

  it("still works for sessions stored without language data", () => {
    expect(quizInstruction(payload)).toEqual({ key: "quiz.askType" });
    expect(quizInstruction({ ...payload, format: "mcq" })).toEqual({ key: "quiz.askChoice" });
    expect(quizInstruction({ ...payload, format: "cloze_mcq" })).toEqual({ key: "quiz.askCloze" });
  });
});

describe("answered options", () => {
  const feedback: QuizFeedback = {
    format: "mcq",
    result: "wrong",
    immediate: true,
    reveal_correct_answer: true,
    correct_answer: "rain",
    contrastive_feedback: null,
    selected_answer_id: "snow",
    selected_answer: "snow",
    reportable: true,
    hint_used: false,
  };
  const outcome = (id: string, value: QuizFeedback) =>
    optionOutcome({ answer_id: id, text: id }, value);

  it("shows the mistake next to the right answer", () => {
    expect(["rain", "snow", "wind"].map((id) => outcome(id, feedback))).toEqual([
      "good",
      "bad",
      "rest",
    ]);
  });

  it("marks a right choice even when the answer is not repeated", () => {
    const right: QuizFeedback = {
      ...feedback,
      result: "correct",
      correct_answer: null,
      selected_answer_id: "rain",
    };
    expect(["rain", "snow"].map((id) => outcome(id, right))).toEqual(["good", "rest"]);
  });

  it("blames no option when the answer was not known", () => {
    const idk: QuizFeedback = { ...feedback, result: "idk", selected_answer_id: null };
    expect(["rain", "snow"].map((id) => outcome(id, idk))).toEqual(["good", "rest"]);
  });
});

describe("session texts", () => {
  const now = Date.parse("2026-09-27T10:00:00Z");
  const due = (value: string | null) => dueText(value, "en", "in about", "UTC", now);

  it("gives minutes for a near date and the day for a far one", () => {
    expect(due("2026-09-27T10:20:00Z")).toContain("in about 20 min");
    expect(due("2026-09-27T18:00:00Z")).not.toMatch(/min|September/);
    expect(due("2026-09-29T18:00:00Z")).toContain("September");
    expect(due("2026-09-27T09:00:00Z")).not.toContain("in about");
    expect(due(null)).toBe("");
    expect(due("not a date")).toBe("");
  });

  it("uses the day of the profile time zone", () => {
    const value = "2026-09-27T23:30:00Z";
    expect(dueText(value, "en", "in about", "UTC", now)).not.toContain("September");
    expect(dueText(value, "en", "in about", "Asia/Tokyo", now)).toContain("September");
  });

  it("translates script and language names, and survives unknown codes", () => {
    expect(displayName("script", "Hira", "fr").toLowerCase()).toBe("hiragana");
    expect(displayName("language", "ja", "en")).toBe("Japanese");
    expect(displayName("language", "!", "en")).toBe("");
    expect(displayName("script", null, "en")).toBe("");
  });

  it("inserts values without reading them as patterns", () => {
    expect(fillText("{track} ({n})", { track: "$& pack", n: 2 })).toBe("$& pack (2)");
  });

  it("maps every blocker to a card list", () => {
    expect(blockerFilter("prerequisite")).toBe("prerequisite_support");
    expect(blockerFilter("anything")).toBe("current_waiting_context");
  });
});
