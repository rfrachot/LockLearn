import type {
  DashboardSession,
  SessionAvailability,
  SessionQuestion,
  SessionState,
  VisibleProfile,
} from "./protocol";

export function isResumableLearnSession(
  last: DashboardSession | null | undefined,
): last is DashboardSession {
  return last !== null && last !== undefined &&
    ["learn", "learning", "bounded"].includes(last.session_type) &&
    ["active", "paused"].includes(last.status) &&
    // Prepared without any card: there is nothing to go back to.
    last.question_count > 0;
}

export function isIntroductionQuestion(
  question: SessionQuestion | null | undefined,
): boolean {
  return question?.payload.selection?.progress_state === "new";
}

export function questionAvailableAtMs(
  question: SessionQuestion | null | undefined,
): number | null {
  const raw = question?.payload.available_at_utc;
  if (typeof raw !== "string") return null;
  const parsed = Date.parse(raw);
  return Number.isNaN(parsed) ? null : parsed;
}

export function canAnswerProfile(profile: VisibleProfile | undefined): boolean {
  return profile !== undefined && profile.role !== "viewer";
}

export function scheduledLearningReminderAt(
  availability: SessionAvailability | undefined,
): string | null {
  if (availability === undefined) return null;
  let earliest: { raw: string; timestamp: number } | undefined;
  for (const blocker of availability.blockers) {
    if (blocker.code !== "scheduled_step" || blocker.until_utc === null) continue;
    const timestamp = Date.parse(blocker.until_utc);
    if (Number.isNaN(timestamp)) continue;
    if (earliest === undefined || timestamp < earliest.timestamp) {
      earliest = { raw: blocker.until_utc, timestamp };
    }
  }
  return earliest?.raw ?? null;
}

export function scheduledLearningWaitingCount(
  availability: SessionAvailability | undefined,
): number {
  if (availability === undefined) return 0;
  return availability.blockers
    .filter((blocker) => blocker.code === "scheduled_step")
    .reduce((total, blocker) => total + blocker.count, 0);
}

export const KNOWN_ALREADY_STREAK_GUARD = 3;
export const KNOWN_ALREADY_TOTAL_GUARD = 5;

function isKnownAlreadyAnswer(answer: unknown): boolean {
  if (typeof answer !== "object" || answer === null) return false;
  const payload = answer as Record<string, unknown>;
  return payload.kind === "learning" && payload.action === "known_already";
}

export function knownAlreadyBulkGuardTriggerIndex(
  answers: SessionState["answers"],
): number | null {
  let totalKnownAlready = 0;
  let consecutiveKnownAlready = 0;

  for (const [index, entry] of answers.entries()) {
    if (isKnownAlreadyAnswer(entry.answer)) {
      totalKnownAlready += 1;
      consecutiveKnownAlready += 1;
      if (
        consecutiveKnownAlready >= KNOWN_ALREADY_STREAK_GUARD ||
        totalKnownAlready >= KNOWN_ALREADY_TOTAL_GUARD
      ) {
        return index;
      }
      continue;
    }
    consecutiveKnownAlready = 0;
  }
  return null;
}

export function shouldShowKnownAlreadyBulkGuard(
  answers: SessionState["answers"],
): boolean {
  if (answers.length === 0) return false;
  return knownAlreadyBulkGuardTriggerIndex(answers) === answers.length - 1;
}
