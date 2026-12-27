import { describe, expect, it } from "vitest";

import { CATALOG, translate, type TranslationKey } from "./i18n";
import {
  canInviteToOrientation,
  describeSetting,
  preferredQuizFormat,
  questionsToAsk,
  shownSettings,
  wordingKey,
} from "./orientation-model";
import type { OrientationQuestion, OrientationSetting, VisibleProfile } from "./protocol";

const QUESTIONS: OrientationQuestion[] = [
  { id: "goal", kind: "choice", options: ["read", "write", "exam", "explore"], only_if: null },
  { id: "exam_date", kind: "date", options: [], only_if: { question: "goal", answers: ["exam"] } },
  { id: "time", kind: "choice", options: ["short", "medium", "long"], only_if: null },
  { id: "play", kind: "choice", options: ["yes", "sometimes", "no"], only_if: null },
  { id: "level", kind: "choice", options: ["beginner", "basics", "comfortable"], only_if: null },
  { id: "answer_mode", kind: "choice", options: ["choose", "type", "mix"], only_if: null },
  {
    id: "reminder_time",
    kind: "choice",
    options: ["morning", "day", "evening", "never"],
    only_if: null,
  },
  {
    id: "reminder_amount",
    kind: "choice",
    options: ["light", "regular", "sustained"],
    only_if: { question: "reminder_time", answers: ["morning", "day", "evening"] },
  },
];

const profile = (settings?: Record<string, unknown>): VisibleProfile => ({
  profile_id: "profile",
  name: "Profile",
  preset: "standard",
  timezone: "Europe/Paris",
  status: "active",
  role: "owner",
  settings,
});

const t = (key: TranslationKey) => translate("en", key);
const ids = (questions: OrientationQuestion[]) => questions.map((question) => question.id);

describe("orientation questions", () => {
  it("asks a follow-up only when its answer calls for it", () => {
    expect(ids(questionsToAsk(QUESTIONS, {}, null))).not.toContain("exam_date");
    expect(ids(questionsToAsk(QUESTIONS, { goal: "exam" }, null))).toContain("exam_date");
    expect(
      ids(questionsToAsk(QUESTIONS, { reminder_time: "never" }, null)),
    ).not.toContain("reminder_amount");
  });

  it("changes one answer together with its follow-up", () => {
    expect(ids(questionsToAsk(QUESTIONS, { goal: "read" }, "goal"))).toEqual(["goal"]);
    expect(ids(questionsToAsk(QUESTIONS, { goal: "exam" }, "goal"))).toEqual([
      "goal",
      "exam_date",
    ]);
  });

  it("has wording for every question and answer", () => {
    const keys = QUESTIONS.flatMap((question) => [
      `orientation.q.${question.id}`,
      ...question.options.map((option) => `orientation.a.${question.id}.${option}`),
    ]);
    expect(keys.filter((key) => !(key in CATALOG.en))).toEqual([]);
  });

  it("speaks to a child in its own words when they exist", () => {
    expect(wordingKey("orientation.q.goal", true)).toBe("orientation.q.goal.child");
    expect(wordingKey("orientation.q.goal", false)).toBe("orientation.q.goal");
    expect(wordingKey("orientation.a.play.yes", true)).toBe("orientation.a.play.yes");
  });
});

describe("orientation settings", () => {
  it("describes each setting in plain words", () => {
    const say = (key: string, value: unknown) => describeSetting(key, value, t, "en");
    expect(say("max_new_per_day_cards", 8)).toBe("8 new cards a day");
    expect(say("max_new_per_day_cards", 1)).toBe("1 new card a day");
    expect(say("daily_push_budget", 0)).toBe("no reminder");
    expect(say("scheduler.active_windows", [{ start: "07:00", end: "12:00" }])).toBe(
      "reminders between 07:00 and 12:00",
    );
    expect(say("learning_preferences.writing_cards", false)).toBe("no writing cards");
    expect(say("learning_preferences.exam_date", null)).toBe("no exam date");
    expect(say("learning_preferences.exam_date", "2027-07-04")).toContain("2027");
    expect(say("learning_preferences.quiz_format", "free_text")).toBe(
      "quizzes with typed answers",
    );
  });

  it("does not show the counts that only support the reminders", () => {
    const setting = (key: string): OrientationSetting => ({
      key,
      value: 1,
      current: 1,
      because: "reminder_amount",
      status: "unchanged",
      used_now: true,
    });
    const settings = [
      setting("daily_push_budget"),
      setting("scheduler.default_learning_count"),
      setting("scheduler.default_quiz_count"),
    ];
    expect(shownSettings(settings, "reminder_amount").map((item) => item.key)).toEqual([
      "daily_push_budget",
    ]);
  });
});

describe("orientation and Profiles", () => {
  it("invites only an owner who has not answered", () => {
    expect(canInviteToOrientation(profile({}))).toBe(true);
    expect(canInviteToOrientation(profile({ _locklearn_orientation: {} }))).toBe(false);
    expect(canInviteToOrientation({ ...profile({}), role: "editor" })).toBe(false);
    expect(canInviteToOrientation(profile())).toBe(false);
    expect(canInviteToOrientation(undefined)).toBe(false);
  });

  it("starts quizzes in the preferred format", () => {
    expect(preferredQuizFormat(profile({ learning_preferences: { quiz_format: "mcq" } }))).toBe(
      "mcq",
    );
    expect(preferredQuizFormat(profile({ learning_preferences: { quiz_format: "odd" } }))).toBe(
      "mixed",
    );
    expect(preferredQuizFormat(profile())).toBe("mixed");
  });
});
