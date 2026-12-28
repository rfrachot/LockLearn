import { describe, expect, it } from "vitest";

import data from "../e2e/paper-data.json";
import { clockText, minutesToSay, missedQuestions, type PaperState } from "./paper-model";

const views = data.fr as unknown as Record<"start" | "finished", PaperState>;

describe("timed exams", () => {
  it("writes the time left", () => {
    expect(clockText(2700)).toBe("45:00");
    expect(clockText(3725)).toBe("1:02:05");
    expect(clockText(4.2)).toBe("0:05");
    expect(clockText(-3)).toBe("0:00");
  });

  it("speaks for the last minutes only", () => {
    expect([301, 300, 61, 60, 1, 0].map(minutesToSay)).toEqual([null, 5, 5, 1, 1, null]);
  });

  it("lists what to look at again, once corrected", () => {
    expect(missedQuestions(views.start)).toEqual([]);
    expect(missedQuestions(views.finished).map((item) => [item.part, item.position])).toEqual([
      [0, 2],
      [0, 4],
      [1, 2],
    ]);
  });
});
