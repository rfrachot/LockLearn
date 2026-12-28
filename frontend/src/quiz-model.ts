import type { TranslationKey } from "./i18n";
import type {
  DashboardSession,
  QuizFeedback,
  QuizOption,
  QuizQuestionPayload,
  SessionQuestion,
  SessionState,
  VisibleProfile,
} from "./protocol";

export function isResumableQuizSession(
  last: DashboardSession | null | undefined,
): last is DashboardSession {
  return last !== null && last !== undefined &&
    ["quiz", "calibration"].includes(last.session_type) &&
    ["active", "paused"].includes(last.status) &&
    // Prepared without any card: there is nothing to go back to.
    last.question_count > 0;
}

export function canQuizProfile(profile: VisibleProfile | undefined): boolean {
  return profile !== undefined && profile.role !== "viewer";
}

/** Free practice: the answers of this session never change a review. */
export function isPracticeSession(session: SessionState): boolean {
  return session.settings?.practice === true;
}

export function practiceCards(session: SessionState): string[] {
  const keys = session.settings?.card_keys;
  return Array.isArray(keys) ? keys.map(String) : [];
}

export function quizPayload(
  question: SessionQuestion | null | undefined,
): QuizQuestionPayload | undefined {
  return question?.payload.quiz;
}

export function isChoiceQuiz(payload: QuizQuestionPayload | undefined): boolean {
  return payload?.format === "mcq" || payload?.format === "cloze_mcq";
}

export function canReportFreeText(
  feedback: QuizFeedback | undefined,
): boolean {
  return (
    feedback?.format === "free_text" &&
    feedback.result === "wrong" &&
    feedback.reportable &&
    typeof feedback.submitted_text === "string" &&
    feedback.grading_policy_kind !== undefined &&
    feedback.grading_policy_version !== undefined &&
    feedback.normalization_version !== undefined
  );
}

export interface QuizInstruction {
  key: TranslationKey;
  script?: string | null;
  language?: string | null;
}

/**
 * What to do, in one sentence. A reading asks for its script: without it, a
 * right answer typed with the wrong keyboard would be refused by surprise.
 */
export function quizInstruction(payload: QuizQuestionPayload): QuizInstruction {
  if (payload.format === "cloze_mcq") return { key: "quiz.askCloze" };
  const reading = payload.answer_role === "reading";
  if (payload.format === "mcq") return { key: reading ? "quiz.askReading" : "quiz.askChoice" };
  if (reading && payload.answer_script) {
    return { key: "quiz.askTypeReading", script: payload.answer_script };
  }
  return payload.answer_language
    ? { key: "quiz.askTypeIn", language: payload.answer_language }
    : { key: "quiz.askType" };
}

/** How one choice is shown once the answer is known. */
export function optionOutcome(option: QuizOption, feedback: QuizFeedback): "good" | "bad" | "rest" {
  const chosen = feedback.selected_answer_id === option.answer_id;
  if (chosen && feedback.result === "correct") return "good";
  if (feedback.reveal_correct_answer && feedback.correct_answer === option.text) return "good";
  return chosen ? "bad" : "rest";
}
