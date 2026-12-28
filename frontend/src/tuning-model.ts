/** "Fine tuning" of a Track: plain words for the stored numbers (ADR-0062, UX-R.6). */

/** Every content type the content schema accepts. */
export const CONTENT_TYPES = [
  "vocabulary",
  "kanji",
  "grammar",
  "expression",
  "sentence",
  "conjugation",
  "culture",
  "custom",
  "notion",
  "exercise",
] as const;
export type ContentType = (typeof CONTENT_TYPES)[number];

const USUAL_TYPES: readonly ContentType[] = CONTENT_TYPES.slice(0, 5);
/** What a Track without direction is made of. */
const COURSE_TYPES: readonly ContentType[] = ["notion", "exercise"];

export const WEIGHT_LEVELS = { never: 0, less: 0.5, normal: 1, more: 2 } as const;
export type WeightLevel = keyof typeof WEIGHT_LEVELS;

export type Weights = Readonly<Record<string, number>>;

/** No weight at all means "all alike"; once one is stored, a missing type counts zero. */
export function storedWeight(weights: Weights, type: ContentType): number {
  if (Object.keys(weights).length === 0) return WEIGHT_LEVELS.normal;
  return Number(weights[type] ?? 0);
}

/** Null when the number was typed by hand and matches no word. */
export function weightLevel(value: number): WeightLevel | null {
  const found = Object.entries(WEIGHT_LEVELS).find(([, weight]) => weight === value);
  return found === undefined ? null : (found[0] as WeightLevel);
}

/** The usual types, and any other one that does not have the normal weight. */
export function shownTypes(weights: Weights, oneLanguage = false): ContentType[] {
  const usual = oneLanguage ? COURSE_TYPES : USUAL_TYPES;
  return CONTENT_TYPES.filter(
    (type) => usual.includes(type) || storedWeight(weights, type) !== WEIGHT_LEVELS.normal,
  );
}

/**
 * The weights to save, or undefined when none changed: writing them for no reason
 * would switch off every type that the form does not show.
 */
export function changedWeights(
  weights: Weights,
  chosen: Readonly<Partial<Record<ContentType, number>>>,
): Record<string, number> | undefined {
  const changed = CONTENT_TYPES.some(
    (type) => chosen[type] !== undefined && chosen[type] !== storedWeight(weights, type),
  );
  if (!changed) return undefined;
  return {
    ...weights,
    ...Object.fromEntries(CONTENT_TYPES.map((type) => [type, storedWeight(weights, type)])),
    ...chosen,
  };
}

const NORMAL_PRIORITY = 1;
const MAIN_PRIORITY = 3;

/** A higher priority gets more (SPEC_V1 section 27, ADR-0038). */
export function isMainTrack(priority: number): boolean {
  return priority > NORMAL_PRIORITY;
}

/** A priority typed by hand is kept as long as the choice does not change. */
export function priorityFor(main: boolean, current: number): number {
  if (main === isMainTrack(current)) return current;
  return main ? MAIN_PRIORITY : NORMAL_PRIORITY;
}
