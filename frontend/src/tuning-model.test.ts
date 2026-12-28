import { describe, expect, it } from "vitest";

import {
  changedWeights,
  isMainTrack,
  priorityFor,
  shownTypes,
  storedWeight,
  weightLevel,
} from "./tuning-model";

describe("content weights in words", () => {
  it("reads no weight as normal, and a missing one as never", () => {
    expect(storedWeight({}, "sentence")).toBe(1);
    expect(storedWeight({ vocabulary: 1 }, "sentence")).toBe(0);
  });

  it("does not write weights when none changed", () => {
    expect(changedWeights({}, { vocabulary: 1, kanji: 1 })).toBeUndefined();
    expect(changedWeights({ vocabulary: 1.3 }, { vocabulary: 1.3, kanji: 0 })).toBeUndefined();
  });

  it("keeps every other type when one changes for the first time", () => {
    expect(changedWeights({}, { kanji: 2 })).toEqual({
      vocabulary: 1,
      kanji: 2,
      grammar: 1,
      expression: 1,
      sentence: 1,
      conjugation: 1,
      culture: 1,
      custom: 1,
      notion: 1,
      exercise: 1,
    });
  });

  it("shows a type that an earlier save switched off, so that it can come back", () => {
    expect(shownTypes({})).toEqual(["vocabulary", "kanji", "grammar", "expression", "sentence"]);
    expect(shownTypes({}, true)).toEqual(["notion", "exercise"]);
    expect(shownTypes({ vocabulary: 1, kanji: 1, conjugation: 1, custom: 1 })).toContain("culture");
  });

  it("does not pretend that a hand-typed weight is one of the words", () => {
    expect(weightLevel(0.5)).toBe("less");
    expect(weightLevel(1.3)).toBeNull();
  });
});

describe("main Track", () => {
  it("is the one with the higher priority, and keeps a hand-typed value", () => {
    expect(isMainTrack(1)).toBe(false);
    expect(priorityFor(true, 1)).toBe(3);
    expect(priorityFor(true, 7)).toBe(7);
    expect(priorityFor(false, 7)).toBe(1);
  });
});
