import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { modelStrokes, type Stroke, type StrokeModelPayload } from "./draw-model";
import { assign, buildPatterns, normaliseDrawing, recognize } from "./draw-recognizer";

const fixture = JSON.parse(
  readFileSync(
    new URL("../../tests/fixtures/kanjivg/stroke_models.json", import.meta.url),
    "utf8",
  ),
) as { models: Record<string, StrokeModelPayload> };
const patterns = buildPatterns(fixture.models);
const characters = Object.keys(fixture.models).sort();

/** Deterministic noise, so that a failure can be reproduced. */
function noise(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296 - 0.5;
  };
}

function jitter(strokes: Stroke[], amplitude: number, seed: number): Stroke[] {
  const next = noise(seed);
  return strokes.map((stroke) =>
    stroke.map(([x, y]) => [x + next() * amplitude, y + next() * amplitude] as const),
  );
}

describe("free recognition", () => {
  it("finds each character from its own model", () => {
    for (const character of characters) {
      const result = recognize(modelStrokes(fixture.models[character]), patterns, 3);
      expect(result[0].key, character).toBe(character);
      expect(result[0].score).toBeCloseTo(0, 5);
    }
  });

  it("does not depend on stroke order or direction", () => {
    for (const character of characters) {
      const strokes = modelStrokes(fixture.models[character])
        .map((stroke, index) => (index % 2 === 0 ? [...stroke].reverse() : stroke))
        .reverse();
      expect(recognize(strokes, patterns, 1)[0].key, character).toBe(character);
    }
  });

  it("does not depend on the size or position of the drawing", () => {
    for (const character of characters) {
      const strokes = modelStrokes(fixture.models[character]).map((stroke) =>
        stroke.map(([x, y]) => [x * 0.4 + 0.5, y * 0.4 + 0.1] as const),
      );
      expect(recognize(strokes, patterns, 1)[0].key, character).toBe(character);
    }
  });

  it("keeps the right character first under moderate noise", () => {
    for (const [index, character] of characters.entries()) {
      const strokes = jitter(modelStrokes(fixture.models[character]), 0.06, index + 1);
      expect(recognize(strokes, patterns, 1)[0].key, character).toBe(character);
    }
  });

  it("returns ranked candidates within the limit", () => {
    const result = recognize(modelStrokes(fixture.models["木"]), patterns, 4);
    expect(result).toHaveLength(4);
    expect(result.map((item) => item.score)).toEqual(
      [...result.map((item) => item.score)].sort((first, second) => first - second),
    );
    expect(recognize(modelStrokes(fixture.models["木"]), patterns, 0)).toEqual([]);
  });

  it("returns nothing for an empty drawing", () => {
    expect(recognize([], patterns)).toEqual([]);
    expect(recognize([[]], patterns)).toEqual([]);
    expect(normaliseDrawing([])).toEqual([]);
  });

  it("only considers characters with a close stroke count", () => {
    const result = recognize(modelStrokes(fixture.models["字"]), patterns, 50);
    const counts = new Map(patterns.map((pattern) => [pattern.key, pattern.strokeCount]));
    expect(result.every((item) => Math.abs((counts.get(item.key) ?? 0) - 6) <= 2)).toBe(true);
  });
});

describe("assignment", () => {
  it("minimises the total cost", () => {
    expect(
      assign([
        [4, 1, 3],
        [2, 0, 5],
        [3, 2, 2],
      ]),
    ).toEqual([1, 0, 2]);
    expect(assign([])).toEqual([]);
  });
});
