import {
  hasAnswer,
  type CourseNode,
  type ExerciseCorrection,
  type ExerciseQuestion,
} from "./exercise-model";
import type { ContentValidity, LessonSectionLink } from "./protocol";

/** What the backend sends of a case study (ADR-0073). */

export type CaseCorrectionMode = "each" | "end";

export interface CaseAttemptSummary {
  attempt_id: string;
  started_at_utc: string;
  finished_at_utc: string | null;
  points: number | null;
  max_points: number;
  /** Questions with something written in them. */
  written: number;
}

export interface CaseSummary {
  case_id: string;
  title: string;
  question_count: number;
  max_points: number;
  validity: ContentValidity | null;
  open: CaseAttemptSummary | null;
  last: CaseAttemptSummary | null;
}

export interface CaseList {
  track_id: string;
  language: string;
  cases: CaseSummary[];
  ended: { title: string; validity: ContentValidity; replacement: string | null }[];
}

export interface CaseQuestion {
  key: string;
  max_points: number;
  points: number | null;
  status: "open" | "answered";
  /** Whether it moves the card of its exercise, or is only practice. */
  counts: boolean;
  draft: Record<string, unknown>;
  saved_at_utc: string | null;
  exercise: ExerciseQuestion | ExerciseCorrection;
  sections: LessonSectionLink[];
}

export interface CaseState {
  attempt_id: string;
  profile_id: string;
  track_id: string;
  case_id: string;
  title: string;
  language: string;
  status: "open" | "finished" | "abandoned";
  correction: CaseCorrectionMode;
  started_at_utc: string;
  finished_at_utc: string | null;
  points: number | null;
  max_points: number;
  statement: CourseNode[];
  documents: { key: string; title: string; annex: boolean; blocks: CourseNode[] }[];
  questions: CaseQuestion[];
  current: string | null;
}

export interface CaseReply {
  case: CaseState;
  /** Fields of each question that could not be read. Nothing was recorded then. */
  unrecognized: Record<string, string[]>;
}

/** The question to show first: the one to answer, or the first of a finished case. */
export function firstQuestion(state: CaseState): string {
  return state.current ?? state.questions[0]?.key ?? "";
}

/** What was typed and not sent yet is newer than what the server kept. */
export function draftOf(question: CaseQuestion, typed: Record<string, Record<string, unknown>>) {
  return typed[question.key] ?? question.draft;
}

/** Questions left without any answer, before everything is corrected. */
export function emptyQuestions(
  state: CaseState,
  typed: Record<string, Record<string, unknown>>,
): number {
  return state.questions.filter(
    (question) => question.status === "open" && !hasAnswer(draftOf(question, typed)),
  ).length;
}

/** Points of the questions corrected so far. */
export function pointsSoFar(state: CaseState): number {
  const total = state.questions.reduce((sum, question) => sum + (question.points ?? 0), 0);
  return Math.round(total * 100) / 100;
}

export function formatPoints(points: number, locale: string): string {
  return new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(points);
}
