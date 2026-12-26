/**
 * Pure logic of the drawing surface (ADR-0058): pointer capture rules, guide
 * geometry and the payload types exchanged with the backend evaluator.
 *
 * Coordinates are in a unit box, origin top-left, y pointing down. Raw stroke
 * coordinates are never stored or logged by the frontend.
 */

import type { UiLanguage } from "./i18n";

export type Point = readonly [number, number];
export type Stroke = readonly Point[];

export const MAX_STROKES = 64;
export const MAX_POINTS_PER_STROKE = 2048;

/** Two reported points closer than this are merged (unit-box length). */
export const MIN_POINT_DISTANCE = 0.004;
/** A touch is ignored for this long after a stylus was used: palm rejection. */
export const PALM_REJECTION_MS = 1500;
/**
 * A captured pointer may leave the surface. Positions are kept within this
 * range, well inside what the backend evaluator accepts.
 */
export const MIN_COORDINATE = -1;
export const MAX_COORDINATE = 2;

export interface StrokeModelPayload {
  version: number;
  strokes: number[][][];
}

export type DefectKind =
  | "wrong_order"
  | "wrong_direction"
  | "misplaced"
  | "wrong_length"
  | "wrong_shape"
  | "missing_stroke"
  | "extra_stroke"
  | "merged_strokes";

export type DefectSeverity = "minor" | "major";
export type DrawingGrade = "A" | "B" | "C" | "D";
export type GuideLevel = "none" | "outline" | "numbers";

export interface DefectPayload {
  kind: DefectKind;
  severity: DefectSeverity;
  drawn_index: number | null;
  model_index: number | null;
  detail: string;
}

export interface StrokeVerdictPayload {
  accepted: boolean;
  expected_index: number;
  matched_index: number | null;
  deviation: number;
  defects: DefectPayload[];
}

export interface CharacterResultPayload {
  grade: DrawingGrade;
  defects: DefectPayload[];
  assignments: (number | null)[];
  deviations: (number | null)[];
  alignment: { scale: number; dx: number; dy: number };
  profile_id: string;
  evaluator_version: number;
}

export type PointerKind = "mouse" | "pen" | "touch";

export interface PointerSample {
  pointerId: number;
  kind: PointerKind;
  /** Position in the unit box of the surface. */
  x: number;
  y: number;
  /** 0 to 1; devices without pressure report 0.5 while pressed. */
  pressure: number;
  /** Milliseconds, from the event timestamp. */
  time: number;
}

export interface InkPoint {
  x: number;
  y: number;
  pressure: number;
}

export function pointerKind(pointerType: string): PointerKind {
  return pointerType === "pen" || pointerType === "touch" ? pointerType : "mouse";
}

function clampCoordinate(value: number): number {
  return Math.min(MAX_COORDINATE, Math.max(MIN_COORDINATE, value));
}

/** Convert a client position to the unit box of a surface rectangle. */
export function toUnit(
  clientX: number,
  clientY: number,
  rect: { left: number; top: number; width: number; height: number },
): Point {
  const side = Math.min(rect.width, rect.height);
  if (side <= 0) return [0, 0];
  return [
    clampCoordinate((clientX - rect.left) / side),
    clampCoordinate((clientY - rect.top) / side),
  ];
}

/**
 * Decides which pointer may draw. One pointer draws at a time, and a touch is
 * refused while a stylus is in use or was used a moment ago, so that a resting
 * palm does not add strokes. A stylus takes over from a touch, because the palm
 * often lands before the tip.
 */
export class PointerGate {
  private activePointerId: number | undefined;
  private activeKind: PointerKind | undefined;
  private lastPenTime = Number.NEGATIVE_INFINITY;

  get active(): number | undefined {
    return this.activePointerId;
  }

  accepts(sample: Pick<PointerSample, "pointerId" | "kind" | "time">): boolean {
    if (this.activePointerId !== undefined) {
      return sample.kind === "pen" && this.activeKind === "touch";
    }
    if (
      sample.kind === "touch" &&
      sample.time - this.lastPenTime < PALM_REJECTION_MS
    ) {
      return false;
    }
    return true;
  }

  begin(sample: Pick<PointerSample, "pointerId" | "kind" | "time">): boolean {
    if (!this.accepts(sample)) return false;
    this.activePointerId = sample.pointerId;
    this.activeKind = sample.kind;
    if (sample.kind === "pen") this.lastPenTime = sample.time;
    return true;
  }

  owns(pointerId: number): boolean {
    return this.activePointerId === pointerId;
  }

  end(sample: Pick<PointerSample, "pointerId" | "kind" | "time">): void {
    if (!this.owns(sample.pointerId)) return;
    this.reset();
    if (sample.kind === "pen") this.lastPenTime = sample.time;
  }

  /** Forget the drawing pointer, for instance when the surface leaves the page. */
  reset(): void {
    this.activePointerId = undefined;
    this.activeKind = undefined;
  }

  /** A stylus hovering or touching elsewhere also counts as "in use". */
  notePen(time: number): void {
    this.lastPenTime = Math.max(this.lastPenTime, time);
  }
}

/** Collects the points of one stroke, dropping near-duplicates. */
export class StrokeRecorder {
  private points: InkPoint[] = [];

  get length(): number {
    return this.points.length;
  }

  get ink(): readonly InkPoint[] {
    return this.points;
  }

  /** Returns true when the point was kept. */
  add(sample: Pick<PointerSample, "x" | "y" | "pressure">): boolean {
    if (!Number.isFinite(sample.x) || !Number.isFinite(sample.y)) return false;
    const last = this.points[this.points.length - 1];
    if (
      last !== undefined &&
      Math.hypot(sample.x - last.x, sample.y - last.y) < MIN_POINT_DISTANCE
    ) {
      return false;
    }
    if (this.points.length >= MAX_POINTS_PER_STROKE) this.thin();
    this.points.push({
      x: sample.x,
      y: sample.y,
      pressure: clampPressure(sample.pressure),
    });
    return true;
  }

  finish(): InkPoint[] {
    const result = this.points;
    this.points = [];
    return result;
  }

  private thin(): void {
    const last = this.points[this.points.length - 1];
    this.points = this.points.filter((_, index) => index % 2 === 0);
    if (last !== undefined && this.points[this.points.length - 1] !== last) {
      this.points.push(last);
    }
  }
}

export function clampPressure(pressure: number): number {
  if (!Number.isFinite(pressure) || pressure <= 0) return 0.5;
  return Math.min(1, pressure);
}

/** Ink width in unit-box length. Pressure only changes the look of the ink. */
export function inkWidth(pressure: number, kind: PointerKind): number {
  const base = 0.022;
  if (kind !== "pen") return base;
  return base * (0.55 + 0.9 * clampPressure(pressure));
}

/** The stroke as sent to the backend: positions only, four decimals. */
export function strokePayload(ink: readonly InkPoint[]): number[][] {
  return ink.map((point) => [round4(point.x), round4(point.y)]);
}

export function round4(value: number): number {
  return Math.round(value * 10000) / 10000;
}

export function polylineLength(stroke: Stroke): number {
  let total = 0;
  for (let index = 1; index < stroke.length; index += 1) {
    total += Math.hypot(
      stroke[index][0] - stroke[index - 1][0],
      stroke[index][1] - stroke[index - 1][1],
    );
  }
  return total;
}

/** Return `count` points evenly spaced along the polyline. */
export function resample(stroke: Stroke, count: number): Point[] {
  if (stroke.length === 0) return [];
  const total = polylineLength(stroke);
  if (total <= 0 || stroke.length < 2) {
    return Array.from({ length: count }, () => stroke[0]);
  }
  const step = total / (count - 1);
  const result: Point[] = [stroke[0]];
  let travelled = 0;
  let target = step;
  for (let index = 1; index < stroke.length; index += 1) {
    const start = stroke[index - 1];
    const end = stroke[index];
    const segment = Math.hypot(end[0] - start[0], end[1] - start[1]);
    while (
      segment > 0 &&
      travelled + segment >= target &&
      result.length < count - 1
    ) {
      const ratio = (target - travelled) / segment;
      result.push([
        start[0] + (end[0] - start[0]) * ratio,
        start[1] + (end[1] - start[1]) * ratio,
      ]);
      target += step;
    }
    travelled += segment;
  }
  while (result.length < count) result.push(stroke[stroke.length - 1]);
  return result;
}

export function modelStrokes(model: StrokeModelPayload | undefined): Stroke[] {
  if (model === undefined) return [];
  return model.strokes.map((stroke) =>
    stroke.map((point) => [point[0], point[1]] as const),
  );
}

/** `points` attribute of an SVG polyline drawn in a 0..1000 view box. */
export function svgPoints(stroke: Stroke): string {
  return stroke
    .map((point) => `${Math.round(point[0] * 1000)},${Math.round(point[1] * 1000)}`)
    .join(" ");
}

export interface GuideStroke {
  index: number;
  points: string;
  /** Start of the stroke, in the 0..1000 view box. */
  start: readonly [number, number];
  /** Where the stroke number is written, in the 0..1000 view box. */
  label: readonly [number, number];
  /** Arrow head showing the direction near the start of the stroke. */
  arrow: string;
}

/** Geometry of the guide: ghost strokes, their numbers and direction hints. */
export function guideStrokes(model: StrokeModelPayload | undefined): GuideStroke[] {
  const labels: (readonly [number, number])[] = [];
  return modelStrokes(model).map((stroke, index) => {
    const sampled = resample(stroke, 12);
    const start = sampled[0];
    const ahead = sampled[2] ?? sampled[sampled.length - 1];
    const length = Math.hypot(ahead[0] - start[0], ahead[1] - start[1]) || 1;
    const ux = (ahead[0] - start[0]) / length;
    const uy = (ahead[1] - start[1]) / length;
    // The number sits just behind the start, away from the stroke itself. When
    // several strokes start at the same place, later numbers step aside.
    const offsets: Point[] = [
      [-ux, -uy],
      [-ux - uy, -uy + ux],
      [-ux + uy, -uy - ux],
      [-uy, ux],
      [uy, -ux],
      [-2 * ux, -2 * uy],
    ];
    const candidates = offsets.map(
      ([dx, dy]) =>
        [
          clampView((start[0] + dx * LABEL_DISTANCE) * 1000),
          clampView((start[1] + dy * LABEL_DISTANCE) * 1000),
        ] as const,
    );
    const label =
      candidates.find((candidate) =>
        labels.every(
          (other) =>
            Math.hypot(candidate[0] - other[0], candidate[1] - other[1]) >= LABEL_CLEARANCE,
        ),
      ) ?? candidates[0];
    labels.push(label);
    const tip: Point = [start[0] + ux * 0.085, start[1] + uy * 0.085];
    const back: Point = [start[0] + ux * 0.04, start[1] + uy * 0.04];
    const arrow = [
      tip,
      [back[0] - uy * 0.024, back[1] + ux * 0.024] as const,
      [back[0] + uy * 0.024, back[1] - ux * 0.024] as const,
    ]
      .map((point) => `${Math.round(point[0] * 1000)},${Math.round(point[1] * 1000)}`)
      .join(" ");
    return {
      index,
      points: svgPoints(stroke),
      start: [Math.round(start[0] * 1000), Math.round(start[1] * 1000)],
      label,
      arrow,
    };
  });
}

const LABEL_DISTANCE = 0.055;
/** Two stroke numbers closer than this, in the 0..1000 view box, would overlap. */
const LABEL_CLEARANCE = 48;

function clampView(value: number): number {
  return Math.round(Math.min(960, Math.max(40, value)));
}

export interface StrokeFeedback {
  /** Worst severity among the defects of this drawn stroke. */
  severity: DefectSeverity;
  kinds: DefectKind[];
  /** Model stroke to show next to the drawn one, when it helps. */
  modelIndex: number | null;
}

export interface DrawingFeedback {
  /** Indexed by drawn stroke. */
  drawn: Map<number, StrokeFeedback>;
  /** Model strokes that were not drawn. */
  missing: number[];
}

/** Group evaluator defects by drawn stroke for display on the surface. */
export function drawingFeedback(defects: readonly DefectPayload[]): DrawingFeedback {
  const drawn = new Map<number, StrokeFeedback>();
  const missing: number[] = [];
  for (const defect of defects) {
    if (defect.drawn_index === null) {
      if (defect.model_index !== null) missing.push(defect.model_index);
      continue;
    }
    const entry = drawn.get(defect.drawn_index) ?? {
      severity: "minor" as DefectSeverity,
      kinds: [],
      modelIndex: null,
    };
    if (defect.severity === "major") entry.severity = "major";
    if (!entry.kinds.includes(defect.kind)) entry.kinds.push(defect.kind);
    if (defect.model_index !== null && defect.kind !== "extra_stroke") {
      entry.modelIndex = defect.model_index;
    }
    drawn.set(defect.drawn_index, entry);
  }
  missing.sort((first, second) => first - second);
  return { drawn, missing };
}

export interface DrawLabels {
  surface: string;
  undo: string;
  clear: string;
  strokeCount: (count: number) => string;
  defects: Record<DefectKind, string>;
}

/**
 * Labels of the drawing surface. They move to the shared catalog when the
 * surface is wired into the Learn and Review screens.
 */
export const DRAW_LABELS: Record<UiLanguage, DrawLabels> = {
  en: {
    surface: "Drawing area",
    undo: "Undo last stroke",
    clear: "Clear",
    strokeCount: (count) => (count === 1 ? "1 stroke drawn" : `${count} strokes drawn`),
    defects: {
      wrong_order: "Drawn in the wrong order",
      wrong_direction: "Drawn in the wrong direction",
      misplaced: "Not in the right place",
      wrong_length: "Wrong length",
      wrong_shape: "Wrong shape",
      missing_stroke: "Missing stroke",
      extra_stroke: "Extra stroke",
      merged_strokes: "Several strokes drawn as one",
    },
  },
  fr: {
    surface: "Zone de dessin",
    undo: "Annuler le dernier trait",
    clear: "Effacer",
    strokeCount: (count) => (count <= 1 ? `${count} trait tracé` : `${count} traits tracés`),
    defects: {
      wrong_order: "Tracé dans le mauvais ordre",
      wrong_direction: "Tracé dans le mauvais sens",
      misplaced: "Mal placé",
      wrong_length: "Mauvaise longueur",
      wrong_shape: "Mauvaise forme",
      missing_stroke: "Trait manquant",
      extra_stroke: "Trait en trop",
      merged_strokes: "Plusieurs traits tracés d'un seul geste",
    },
  },
};
