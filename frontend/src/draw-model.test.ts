import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import {
  DRAW_LABELS,
  MAX_COORDINATE,
  MAX_POINTS_PER_STROKE,
  MIN_COORDINATE,
  MIN_POINT_DISTANCE,
  PALM_REJECTION_MS,
  PointerGate,
  StrokeRecorder,
  clampPressure,
  distanceToStroke,
  drawingFeedback,
  guideStrokes,
  inkWidth,
  modelStrokes,
  pointerKind,
  polylineLength,
  resample,
  strokePayload,
  svgPoints,
  toUnit,
  type DefectPayload,
  type Point,
  type StrokeModelPayload,
} from "./draw-model";

const fixture = JSON.parse(
  readFileSync(
    new URL("../../tests/fixtures/kanjivg/stroke_models.json", import.meta.url),
    "utf8",
  ),
) as { models: Record<string, StrokeModelPayload> };

/** Where the guide writes each stroke number, back in unit-box coordinates. */
function labelPoints(model: StrokeModelPayload): Point[] {
  return guideStrokes(model).map((stroke) => [stroke.label[0] / 1000, stroke.label[1] / 1000]);
}

function defect(
  kind: DefectPayload["kind"],
  severity: DefectPayload["severity"],
  drawn: number | null,
  model: number | null,
): DefectPayload {
  return { kind, severity, drawn_index: drawn, model_index: model, detail: "" };
}

describe("drawing surface coordinates", () => {
  it("maps a client position to the unit box of the surface", () => {
    const rect = { left: 100, top: 50, width: 300, height: 300 };
    expect(toUnit(100, 50, rect)).toEqual([0, 0]);
    expect(toUnit(250, 200, rect)).toEqual([0.5, 0.5]);
    expect(toUnit(400, 350, rect)).toEqual([1, 1]);
    expect(toUnit(10, 10, { left: 0, top: 0, width: 0, height: 0 })).toEqual([0, 0]);
  });

  it("keeps a pointer that left the surface within the accepted range", () => {
    const rect = { left: 100, top: 50, width: 300, height: 300 };
    expect(toUnit(1e9, -1e9, rect)).toEqual([MAX_COORDINATE, MIN_COORDINATE]);
    expect(toUnit(40, 500, rect)).toEqual([-0.2, 1.5]);
  });

  it("treats unknown pointer types as a mouse", () => {
    expect(pointerKind("pen")).toBe("pen");
    expect(pointerKind("touch")).toBe("touch");
    expect(pointerKind("mouse")).toBe("mouse");
    expect(pointerKind("")).toBe("mouse");
  });
});

describe("pointer gate", () => {
  it("lets one pointer draw at a time", () => {
    const gate = new PointerGate();
    expect(gate.begin({ pointerId: 1, kind: "touch", time: 0 })).toBe(true);
    expect(gate.begin({ pointerId: 2, kind: "touch", time: 5 })).toBe(false);
    expect(gate.owns(1)).toBe(true);
    expect(gate.owns(2)).toBe(false);
    gate.end({ pointerId: 2, kind: "touch", time: 6 });
    expect(gate.active).toBe(1);
    gate.end({ pointerId: 1, kind: "touch", time: 7 });
    expect(gate.active).toBeUndefined();
    expect(gate.begin({ pointerId: 2, kind: "touch", time: 8 })).toBe(true);
  });

  it("ignores a touch while a stylus is in use and shortly after", () => {
    const gate = new PointerGate();
    expect(gate.begin({ pointerId: 1, kind: "pen", time: 1000 })).toBe(true);
    gate.end({ pointerId: 1, kind: "pen", time: 2000 });
    expect(gate.accepts({ pointerId: 2, kind: "touch", time: 2000 + PALM_REJECTION_MS - 1 })).toBe(
      false,
    );
    expect(gate.accepts({ pointerId: 2, kind: "touch", time: 2000 + PALM_REJECTION_MS })).toBe(
      true,
    );
    expect(gate.accepts({ pointerId: 3, kind: "pen", time: 2001 })).toBe(true);
    expect(gate.accepts({ pointerId: 4, kind: "mouse", time: 2001 })).toBe(true);
  });

  it("lets a stylus take over from a palm that landed first", () => {
    const gate = new PointerGate();
    expect(gate.begin({ pointerId: 1, kind: "touch", time: 0 })).toBe(true);
    expect(gate.begin({ pointerId: 2, kind: "pen", time: 20 })).toBe(true);
    expect(gate.owns(1)).toBe(false);
    gate.end({ pointerId: 1, kind: "touch", time: 30 });
    expect(gate.active).toBe(2);
    expect(gate.begin({ pointerId: 3, kind: "pen", time: 40 })).toBe(false);
    expect(gate.begin({ pointerId: 4, kind: "mouse", time: 40 })).toBe(false);
  });

  it("does not let a stylus interrupt a mouse stroke", () => {
    const gate = new PointerGate();
    expect(gate.begin({ pointerId: 1, kind: "mouse", time: 0 })).toBe(true);
    expect(gate.begin({ pointerId: 2, kind: "pen", time: 20 })).toBe(false);
  });

  it("forgets the drawing pointer on reset but remembers the stylus", () => {
    const gate = new PointerGate();
    expect(gate.begin({ pointerId: 1, kind: "pen", time: 100 })).toBe(true);
    gate.reset();
    expect(gate.active).toBeUndefined();
    expect(gate.begin({ pointerId: 2, kind: "touch", time: 200 })).toBe(false);
    expect(gate.begin({ pointerId: 3, kind: "pen", time: 200 })).toBe(true);
  });

  it("counts a hovering stylus as in use", () => {
    const gate = new PointerGate();
    gate.notePen(500);
    expect(gate.begin({ pointerId: 1, kind: "touch", time: 600 })).toBe(false);
    expect(gate.begin({ pointerId: 1, kind: "touch", time: 500 + PALM_REJECTION_MS })).toBe(true);
  });
});

describe("stroke recorder", () => {
  it("drops near-duplicate and invalid points", () => {
    const recorder = new StrokeRecorder();
    expect(recorder.add({ x: 0.1, y: 0.1, pressure: 0.5 })).toBe(true);
    expect(recorder.add({ x: 0.1 + MIN_POINT_DISTANCE / 2, y: 0.1, pressure: 0.5 })).toBe(false);
    expect(recorder.add({ x: Number.NaN, y: 0.1, pressure: 0.5 })).toBe(false);
    expect(recorder.add({ x: 0.2, y: 0.1, pressure: 0.9 })).toBe(true);
    const ink = recorder.finish();
    expect(ink).toEqual([
      { x: 0.1, y: 0.1, pressure: 0.5 },
      { x: 0.2, y: 0.1, pressure: 0.9 },
    ]);
    expect(recorder.length).toBe(0);
  });

  it("never exceeds the point limit and keeps both ends", () => {
    const recorder = new StrokeRecorder();
    const total = MAX_POINTS_PER_STROKE * 3;
    for (let index = 0; index < total; index += 1) {
      recorder.add({ x: index * 0.01, y: 0, pressure: 0.5 });
    }
    const ink = recorder.finish();
    expect(ink.length).toBeLessThanOrEqual(MAX_POINTS_PER_STROKE);
    expect(ink[0].x).toBe(0);
    expect(ink[ink.length - 1].x).toBeCloseTo((total - 1) * 0.01);
  });

  it("sends positions only, rounded to four decimals", () => {
    expect(strokePayload([{ x: 0.123456, y: 0.987654, pressure: 0.31 }])).toEqual([
      [0.1235, 0.9877],
    ]);
  });
});

describe("ink", () => {
  it("uses pressure for a stylus only", () => {
    expect(clampPressure(0)).toBe(0.5);
    expect(clampPressure(Number.NaN)).toBe(0.5);
    expect(clampPressure(3)).toBe(1);
    expect(inkWidth(0.1, "touch")).toBe(inkWidth(0.9, "mouse"));
    expect(inkWidth(0.9, "pen")).toBeGreaterThan(inkWidth(0.2, "pen"));
  });
});

describe("geometry", () => {
  it("measures and resamples a polyline evenly", () => {
    const stroke = [
      [0, 0],
      [1, 0],
      [1, 1],
    ] as const;
    expect(polylineLength(stroke)).toBe(2);
    const sampled = resample(stroke, 5);
    expect(sampled).toHaveLength(5);
    expect(sampled[0]).toEqual([0, 0]);
    expect(sampled[2][0]).toBeCloseTo(1);
    expect(sampled[2][1]).toBeCloseTo(0);
    expect(sampled[4]).toEqual([1, 1]);
    expect(resample([[0.3, 0.4]], 3)).toEqual([
      [0.3, 0.4],
      [0.3, 0.4],
      [0.3, 0.4],
    ]);
    expect(resample([], 3)).toEqual([]);
  });

  it("builds the guide from point lists only", () => {
    const guide = guideStrokes({
      version: 1,
      strokes: [
        [
          [0.2, 0.5],
          [0.8, 0.5],
        ],
        [
          [0.5, 0.2],
          [0.5, 0.8],
        ],
      ],
    });
    expect(guide.map((stroke) => stroke.index)).toEqual([0, 1]);
    expect(guide[0].points).toBe("200,500 800,500");
    expect(guide[0].start).toEqual([200, 500]);
    // The number sits behind the start: to the left of a left-to-right stroke.
    expect(guide[0].label[0]).toBeLessThan(200);
    expect(guide[0].label[1]).toBe(500);
    expect(guide[1].label[1]).toBeLessThan(200);
    expect(guide[0].arrow.split(" ")).toHaveLength(3);
    expect(guideStrokes(undefined)).toEqual([]);
    expect(svgPoints([[0.1234, 0.5]])).toBe("123,500");
  });
});

describe("stroke numbers", () => {
  it("measures the distance from a point to a polyline", () => {
    const stroke: Point[] = [
      [0, 0],
      [1, 0],
      [1, 1],
    ];
    expect(distanceToStroke([0.5, 0.2], stroke)).toBeCloseTo(0.2);
    expect(distanceToStroke([1.3, 0.5], stroke)).toBeCloseTo(0.3);
    expect(distanceToStroke([-0.3, -0.4], stroke)).toBeCloseTo(0.5);
  });

  it("keeps two numbers apart when their strokes start at the same place", () => {
    // Like the two falling strokes of 本, which both start where two others cross.
    const model: StrokeModelPayload = {
      version: 1,
      strokes: [
        [
          [0.2, 0.3],
          [0.8, 0.3],
        ],
        [
          [0.5, 0.1],
          [0.5, 0.9],
        ],
        [
          [0.5, 0.3],
          [0.15, 0.7],
        ],
        [
          [0.5, 0.3],
          [0.85, 0.7],
        ],
      ],
    };
    const strokes = modelStrokes(model);
    const labels = labelPoints(model);

    labels.forEach((label, index) => {
      const own = distanceToStroke(label, strokes[index]);
      strokes.forEach((stroke, other) => {
        if (other !== index) expect(distanceToStroke(label, stroke)).toBeGreaterThan(own);
      });
    });
    expect(Math.hypot(labels[2][0] - labels[3][0], labels[2][1] - labels[3][1])).toBeGreaterThan(
      0.1,
    );
    // The third number is on the side of the third stroke, not of the fourth.
    expect(labels[2][0]).toBeLessThan(0.5);
    expect(labels[3][0]).toBeGreaterThan(0.5);
  });

  it.each(Object.keys(fixture.models).sort())(
    "writes each number of %s next to its own stroke, clear of the others",
    (character) => {
      const model = fixture.models[character];
      const strokes = modelStrokes(model);
      const labels = labelPoints(model);

      labels.forEach((label, index) => {
        expect(label[0]).toBeGreaterThanOrEqual(0.04);
        expect(label[0]).toBeLessThanOrEqual(0.96);
        expect(label[1]).toBeGreaterThanOrEqual(0.04);
        expect(label[1]).toBeLessThanOrEqual(0.96);
        const own = distanceToStroke(label, strokes[index]);
        expect(own).toBeLessThan(0.08);
        strokes.forEach((stroke, other) => {
          if (other !== index) expect(distanceToStroke(label, stroke)).toBeGreaterThan(own);
        });
        labels.forEach((otherLabel, other) => {
          if (other !== index) {
            expect(
              Math.hypot(label[0] - otherLabel[0], label[1] - otherLabel[1]),
            ).toBeGreaterThan(0.045);
          }
        });
      });
    },
  );

  it("computes the guide of a model once", () => {
    const model = fixture.models["本"];
    expect(guideStrokes(model)).toBe(guideStrokes(model));
  });
});

describe("feedback", () => {
  it("groups defects by drawn stroke and keeps the worst severity", () => {
    const feedback = drawingFeedback([
      defect("misplaced", "minor", 0, 0),
      defect("wrong_shape", "major", 0, 0),
      defect("extra_stroke", "major", 3, null),
      defect("missing_stroke", "major", null, 4),
      defect("missing_stroke", "major", null, 2),
    ]);
    expect(feedback.drawn.get(0)).toEqual({
      severity: "major",
      kinds: ["misplaced", "wrong_shape"],
      modelIndex: 0,
    });
    expect(feedback.drawn.get(3)).toEqual({
      severity: "major",
      kinds: ["extra_stroke"],
      modelIndex: null,
    });
    expect(feedback.missing).toEqual([2, 4]);
  });

  it("has a label for every defect in every language", () => {
    for (const labels of Object.values(DRAW_LABELS)) {
      expect(Object.values(labels.defects).every((text) => text.length > 0)).toBe(true);
      expect(labels.strokeCount(1)).not.toBe(labels.strokeCount(2));
    }
  });
});
