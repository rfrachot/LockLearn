import { describe, expect, it } from "vitest";

import data from "../e2e/case-data.json";
import {
  emptyQuestions,
  firstQuestion,
  formatPoints,
  pointsSoFar,
  type CaseState,
} from "./case-model";

const views = data.fr as unknown as Record<"start" | "second" | "finished", CaseState>;

describe("case studies", () => {
  it("opens where the work goes on, or at the top once finished", () => {
    expect(firstQuestion(views.start)).toBe("boards");
    expect(firstQuestion(views.second)).toBe("bill");
    expect(firstQuestion(views.finished)).toBe("boards");
  });

  it("counts what is typed and not saved yet", () => {
    expect(emptyQuestions(views.start, {})).toBe(4);
    expect(emptyQuestions(views.start, { bill: { net: "3" } })).toBe(3);
    expect(emptyQuestions(views.start, { bill: { net: " " } })).toBe(4);
    expect(emptyQuestions(views.finished, {})).toBe(0);
  });

  it("adds the points to the hundredth", () => {
    expect(pointsSoFar(views.start)).toBe(0);
    expect(pointsSoFar(views.finished)).toBe(views.finished.points);
    expect(formatPoints(12.5, "fr")).toBe("12,5");
    expect(formatPoints(12.5, "en")).toBe("12.5");
  });
});
