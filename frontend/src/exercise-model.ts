import type { UiLanguage } from "./i18n";
import type { SessionQuestion } from "./protocol";

/** What the backend sends of a generated exercise (ADR-0071). */

export interface CourseNode {
  type: string;
  [key: string]: unknown;
}

export interface NumberValue {
  type: "number";
  value: string;
  places: number;
  unit?: string | null;
}

/** An option, a line, one side of a pair: a piece of sentence with its id. */
export interface FieldItem {
  id: string;
  content: CourseNode[];
}

export interface AnswerGroup {
  left: string[];
  right: string[];
}

export interface ExerciseField {
  id: string;
  type: string;
  label: string;
  /** Stands inside the statement. */
  placed?: boolean;
  places?: number;
  unit?: string | null;
  multiple?: boolean;
  options?: FieldItem[];
  lines?: FieldItem[];
  items?: FieldItem[];
  left?: FieldItem[];
  right?: FieldItem[];
  left_label?: string;
  right_label?: string;
  key_label?: string;
  /** Table where the keys of a balanced table are looked up. */
  reference?: string;
}

export type FieldStatus =
  | "correct"
  | "carried"
  | "partial"
  | "known_mistake"
  | "wrong"
  | "blank"
  | "unrecognized";

export interface FieldResult {
  id: string;
  status: FieldStatus;
  earned: number;
  weight: number;
  given: unknown;
  message: string | null;
  details?: BalanceDetails;
}

/** How each row of a balanced table was read. */
export interface BalanceDetails {
  solution: number;
  rows: ("right" | "amount" | "key" | "extra")[];
  balanced: boolean;
  turned: boolean;
}

export interface ExerciseQuestion {
  draw_id: string;
  kind: "question" | "example" | "correction";
  title: string;
  language: string;
  statement: CourseNode[];
  fields: ExerciseField[];
  hint_count: number;
  hints: CourseNode[];
}

/** A question with its answers: a worked example, or one already answered. */
export interface SolvedExercise extends ExerciseQuestion {
  answers: Record<string, unknown>;
  solution: CourseNode[];
}

export interface ExerciseCorrection extends SolvedExercise {
  hints_used: number;
  answered_at_utc: string;
  grading: {
    verdict: "success" | "hold" | "relearn" | "failure" | "idk";
    result: "correct" | "partial" | "wrong" | "idk";
    score: number;
    fields: FieldResult[];
  };
}

export function exercisePayload(
  question: SessionQuestion | null | undefined,
): ExerciseQuestion | undefined {
  return question?.payload.exercise as ExerciseQuestion | undefined;
}

export function isNumberValue(value: unknown): value is NumberValue {
  return (
    typeof value === "object" &&
    value !== null &&
    (value as NumberValue).type === "number" &&
    typeof (value as NumberValue).value === "string"
  );
}

/**
 * Writes an exact decimal the way the reader expects it. The digits stay a text all
 * along: a JavaScript number would change the last ones of a long amount.
 */
export function formatDecimal(
  value: string,
  places: number,
  locale: UiLanguage,
  unit?: string | null,
): string {
  const format = new Intl.NumberFormat(locale, {
    minimumFractionDigits: places,
    maximumFractionDigits: places,
  });
  const written = format
    .format(value as unknown as number)
    .replace(/^-/, "\u2212");
  return unit ? `${written}\u00a0${unit}` : written;
}

export function formatDate(value: string, locale: UiLanguage): string {
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" }).format(date);
}

/** The words of a piece of sentence, where only a text can be shown. */
export function contentText(content: readonly CourseNode[], locale: UiLanguage): string {
  return content
    .map((node) => {
      if (Array.isArray(node.children)) return contentText(node.children as CourseNode[], locale);
      if (node.type === "text") return String(node.text ?? "");
      if (node.type === "line_break") return " ";
      if (node.type !== "value") return "";
      const value = String(node.value ?? "");
      if (node.format === "date") return formatDate(value, locale);
      const places = typeof node.places === "number" ? node.places : 0;
      return formatDecimal(value, places, locale, node.unit as string | undefined);
    })
    .join("");
}

export function isBlankAnswer(answer: unknown): boolean {
  if (typeof answer === "string") return answer.trim() === "";
  return typeof answer !== "object" || answer === null || Object.keys(answer).length === 0;
}

export function hasAnswer(answers: Record<string, unknown>): boolean {
  return Object.values(answers).some((answer) => !isBlankAnswer(answer));
}

/** Colour of a result. The words next to it say the same thing. */
export function fieldTone(status: FieldStatus): "good" | "bad" | "rest" {
  if (status === "correct" || status === "carried") return "good";
  return status === "blank" || status === "partial" ? "rest" : "bad";
}
