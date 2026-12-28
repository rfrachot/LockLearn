import type { CaseQuestion, CaseState } from "./case-model";
import type { ContentValidity } from "./protocol";

/** What the backend sends of a timed exam made of case studies (ADR-0073). */

export interface PaperAttemptSummary {
  attempt_id: string;
  status: "open" | "finished";
  end_reason: "handed_in" | "time_up" | null;
  points: number | null;
  max_points: number;
  scale: number | null;
  mark: number | null;
  started_at_utc: string;
  ends_at_utc: string;
  finished_at_utc: string | null;
}

export interface PaperSummary {
  exam_paper_id: string;
  title: string;
  duration_minutes: number;
  part_count: number;
  question_count: number;
  max_points: number;
  scale: number | null;
  /** Whether the learner may look the names behind the keys up. */
  labels: boolean;
  validity: ContentValidity | null;
  open: PaperAttemptSummary | null;
  results: PaperAttemptSummary[];
}

export interface PaperList {
  track_id: string;
  language: string;
  papers: PaperSummary[];
}

export interface PaperState extends Omit<PaperAttemptSummary, "status"> {
  status: "open" | "finished";
  profile_id: string;
  track_id: string;
  exam_paper_id: string;
  title: string;
  language: string;
  labels: boolean;
  /** Counted by the server: the clock of this device may be wrong. */
  remaining_seconds: number;
  parts: CaseState[];
}

export interface PaperReply {
  exam: PaperState;
  unrecognized: { part: number; question_key: string; fields: string[] }[];
}

export interface MissedQuestion {
  part: number;
  position: number;
  question: CaseQuestion;
}

/** Questions that did not earn all their points, in the order of the exam. */
export function missedQuestions(state: PaperState): MissedQuestion[] {
  return state.parts.flatMap((open, part) =>
    open.questions.flatMap((question, index) =>
      question.points !== null && question.points < question.max_points
        ? [{ part, position: index + 1, question }]
        : [],
    ),
  );
}

/** "1:02:05" or "42:10". */
export function clockText(seconds: number): string {
  const left = Math.max(0, Math.ceil(seconds));
  const two = (value: number) => String(value).padStart(2, "0");
  const hours = Math.floor(left / 3600);
  const minutes = Math.floor((left % 3600) / 60);
  return hours > 0
    ? `${hours}:${two(minutes)}:${two(left % 60)}`
    : `${minutes}:${two(left % 60)}`;
}

/** The last minutes said aloud: a screen reader does not follow the clock. */
export function minutesToSay(seconds: number): 5 | 1 | null {
  if (seconds <= 0) return null;
  return seconds <= 60 ? 1 : seconds <= 300 ? 5 : null;
}
