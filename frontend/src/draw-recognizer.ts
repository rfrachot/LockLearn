/**
 * Free recognition of a drawn character, for library lookup only (ADR-0058).
 *
 * It ranks candidate characters for an unknown drawing, on the device and with
 * no network call. It tolerates a wrong stroke order and direction. It never
 * grades an answer: grading belongs to the backend evaluator.
 */

import {
  modelStrokes,
  resample,
  type Point,
  type Stroke,
  type StrokeModelPayload,
} from "./draw-model";

const STROKE_SAMPLES = 8;
const GRID = 4;
const SHORTLIST = 400;
const STROKE_COUNT_WINDOW = 2;
const UNMATCHED_COST = 0.5;
const REVERSED_PENALTY = 0.02;

export interface RecognitionPattern {
  /** What the caller gets back: a character or a library identifier. */
  key: string;
  strokeCount: number;
  /** strokeCount x STROKE_SAMPLES x 2 coordinates, normalised. */
  strokes: Float32Array;
  /** GRID x GRID share of the ink in each cell. */
  grid: Float32Array;
}

export interface RecognitionCandidate {
  key: string;
  /** Lower is closer. Only meaningful to rank candidates of one query. */
  score: number;
}

/** Centre the drawing and bring its larger side to 1, keeping proportions. */
export function normaliseDrawing(strokes: readonly Stroke[]): Point[][] {
  const sampled = strokes
    .filter((stroke) => stroke.length > 0)
    .map((stroke) => resample(stroke, STROKE_SAMPLES));
  if (sampled.length === 0) return [];
  let left = Infinity;
  let top = Infinity;
  let right = -Infinity;
  let bottom = -Infinity;
  for (const stroke of sampled) {
    for (const [x, y] of stroke) {
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
    }
  }
  const extent = Math.max(right - left, bottom - top);
  const scale = extent > 1e-6 ? 1 / extent : 1;
  const centreX = (left + right) / 2;
  const centreY = (top + bottom) / 2;
  return sampled.map((stroke) =>
    stroke.map(
      ([x, y]) => [(x - centreX) * scale + 0.5, (y - centreY) * scale + 0.5] as const,
    ),
  );
}

export function buildPattern(key: string, strokes: readonly Stroke[]): RecognitionPattern {
  const normalised = normaliseDrawing(strokes);
  const flat = new Float32Array(normalised.length * STROKE_SAMPLES * 2);
  normalised.forEach((stroke, strokeIndex) => {
    stroke.forEach(([x, y], pointIndex) => {
      const offset = (strokeIndex * STROKE_SAMPLES + pointIndex) * 2;
      flat[offset] = x;
      flat[offset + 1] = y;
    });
  });
  return { key, strokeCount: normalised.length, strokes: flat, grid: inkGrid(flat) };
}

export function buildPatterns(
  models: Readonly<Record<string, StrokeModelPayload>>,
): RecognitionPattern[] {
  return Object.keys(models)
    .sort()
    .map((key) => buildPattern(key, modelStrokes(models[key])));
}

/** Rank the patterns closest to a free drawing, best first. */
export function recognize(
  strokes: readonly Stroke[],
  patterns: readonly RecognitionPattern[],
  limit = 10,
): RecognitionCandidate[] {
  const query = buildPattern("", strokes);
  if (query.strokeCount === 0 || limit <= 0) return [];
  const shortlist = patterns
    .filter(
      (pattern) =>
        pattern.strokeCount > 0 &&
        Math.abs(pattern.strokeCount - query.strokeCount) <= STROKE_COUNT_WINDOW,
    )
    .map((pattern) => ({ pattern, distance: gridDistance(query.grid, pattern.grid) }))
    .sort(
      (first, second) =>
        first.distance - second.distance || compareKeys(first.pattern.key, second.pattern.key),
    )
    .slice(0, Math.max(SHORTLIST, limit));
  return shortlist
    .map(({ pattern }) => ({ key: pattern.key, score: matchScore(query, pattern) }))
    .sort((first, second) => first.score - second.score || compareKeys(first.key, second.key))
    .slice(0, limit);
}

function compareKeys(first: string, second: string): number {
  return first < second ? -1 : first > second ? 1 : 0;
}

/** Share of the ink per cell, each point spread over its nearest cells. */
function inkGrid(flat: Float32Array): Float32Array {
  const grid = new Float32Array(GRID * GRID);
  const count = flat.length / 2;
  if (count === 0) return grid;
  for (let index = 0; index < flat.length; index += 2) {
    const gx = Math.min(GRID - 1, Math.max(0, flat[index] * GRID - 0.5));
    const gy = Math.min(GRID - 1, Math.max(0, flat[index + 1] * GRID - 0.5));
    const x0 = Math.floor(gx);
    const y0 = Math.floor(gy);
    const x1 = Math.min(GRID - 1, x0 + 1);
    const y1 = Math.min(GRID - 1, y0 + 1);
    const fx = gx - x0;
    const fy = gy - y0;
    grid[y0 * GRID + x0] += (1 - fx) * (1 - fy);
    grid[y0 * GRID + x1] += fx * (1 - fy);
    grid[y1 * GRID + x0] += (1 - fx) * fy;
    grid[y1 * GRID + x1] += fx * fy;
  }
  for (let index = 0; index < grid.length; index += 1) grid[index] /= count;
  return grid;
}

function gridDistance(first: Float32Array, second: Float32Array): number {
  let total = 0;
  for (let index = 0; index < first.length; index += 1) {
    total += Math.abs(first[index] - second[index]);
  }
  return total;
}

/** Mean point distance between two strokes, in either drawing direction. */
function strokeDistance(
  query: Float32Array,
  queryStroke: number,
  pattern: Float32Array,
  patternStroke: number,
): number {
  const queryBase = queryStroke * STROKE_SAMPLES * 2;
  const patternBase = patternStroke * STROKE_SAMPLES * 2;
  let forward = 0;
  let backward = 0;
  for (let point = 0; point < STROKE_SAMPLES; point += 1) {
    const qx = query[queryBase + point * 2];
    const qy = query[queryBase + point * 2 + 1];
    const mirrored = STROKE_SAMPLES - 1 - point;
    forward += Math.hypot(
      qx - pattern[patternBase + point * 2],
      qy - pattern[patternBase + point * 2 + 1],
    );
    backward += Math.hypot(
      qx - pattern[patternBase + mirrored * 2],
      qy - pattern[patternBase + mirrored * 2 + 1],
    );
  }
  return Math.min(forward, backward + REVERSED_PENALTY * STROKE_SAMPLES) / STROKE_SAMPLES;
}

function matchScore(query: RecognitionPattern, pattern: RecognitionPattern): number {
  const size = Math.max(query.strokeCount, pattern.strokeCount);
  const cost: number[][] = [];
  for (let row = 0; row < size; row += 1) {
    const line = new Array<number>(size).fill(UNMATCHED_COST);
    if (row < query.strokeCount) {
      for (let column = 0; column < pattern.strokeCount; column += 1) {
        line[column] = Math.min(
          UNMATCHED_COST,
          strokeDistance(query.strokes, row, pattern.strokes, column),
        );
      }
    }
    cost.push(line);
  }
  const columns = assign(cost);
  let total = 0;
  for (let row = 0; row < size; row += 1) total += cost[row][columns[row]];
  return total / size;
}

/** Solve the square assignment problem; return the column of each row. */
export function assign(cost: readonly (readonly number[])[]): number[] {
  const size = cost.length;
  const rowPotential = new Array<number>(size + 1).fill(0);
  const columnPotential = new Array<number>(size + 1).fill(0);
  const columnOwner = new Array<number>(size + 1).fill(0);
  const previous = new Array<number>(size + 1).fill(0);
  for (let row = 1; row <= size; row += 1) {
    columnOwner[0] = row;
    let current = 0;
    const minimum = new Array<number>(size + 1).fill(Infinity);
    const used = new Array<boolean>(size + 1).fill(false);
    do {
      used[current] = true;
      const owner = columnOwner[current];
      let delta = Infinity;
      let following = 0;
      for (let column = 1; column <= size; column += 1) {
        if (used[column]) continue;
        const reduced =
          cost[owner - 1][column - 1] - rowPotential[owner] - columnPotential[column];
        if (reduced < minimum[column]) {
          minimum[column] = reduced;
          previous[column] = current;
        }
        if (minimum[column] < delta) {
          delta = minimum[column];
          following = column;
        }
      }
      for (let column = 0; column <= size; column += 1) {
        if (used[column]) {
          rowPotential[columnOwner[column]] += delta;
          columnPotential[column] -= delta;
        } else {
          minimum[column] -= delta;
        }
      }
      current = following;
    } while (columnOwner[current] !== 0);
    while (current !== 0) {
      const origin = previous[current];
      columnOwner[current] = columnOwner[origin];
      current = origin;
    }
  }
  const result = new Array<number>(size).fill(0);
  for (let column = 1; column <= size; column += 1) {
    result[columnOwner[column] - 1] = column - 1;
  }
  return result;
}
