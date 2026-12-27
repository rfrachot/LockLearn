import { describe, expect, it } from "vitest";

import { progressBounds } from "./design-system";

describe("progressBounds", () => {
  it("clamps the value into the range", () => {
    expect(progressBounds(3, 10)).toEqual({ value: 3, max: 10 });
    expect(progressBounds(12, 10)).toEqual({ value: 10, max: 10 });
    expect(progressBounds(-1, 10)).toEqual({ value: 0, max: 10 });
  });

  it("treats an empty or invalid range as no progress", () => {
    expect(progressBounds(3, 0)).toEqual({ value: 0, max: 0 });
    expect(progressBounds(Number.NaN, Number.NaN)).toEqual({ value: 0, max: 0 });
  });
});
