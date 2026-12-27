import { isResumableLearnSession } from "./learn-model";
import { isResumableQuizSession } from "./quiz-model";
import { ranked } from "./next-action";
import type {
  DashboardResponse,
  DashboardTrack,
  SessionAvailability,
} from "./protocol";

export interface TrackReadiness {
  track: DashboardTrack;
  quiz: SessionAvailability;
  learn: SessionAvailability;
}

/** The one thing to do now. Every number comes from the backend. */
export type HomeAction =
  | { kind: "resume"; track: DashboardTrack; sessionId: string; answered: number; total: number }
  | { kind: "review" | "learn"; track: DashboardTrack; count: number }
  | { kind: "none"; nextAtUtc: string | null };

/**
 * An unfinished session first, then due reviews, then learning. Between Tracks:
 * priority, then the number of cards ready.
 */
export function homeAction(
  dashboard: DashboardResponse,
  readiness: readonly TrackReadiness[],
): HomeAction {
  const unfinished = dashboard.tracks
    .filter(
      (track) =>
        isResumableQuizSession(track.last_session) || isResumableLearnSession(track.last_session),
    )
    .sort((left, right) =>
      right.last_session!.last_activity_at_utc.localeCompare(
        left.last_session!.last_activity_at_utc,
      ),
    )[0];
  if (unfinished?.last_session) {
    return {
      kind: "resume",
      track: unfinished,
      sessionId: unfinished.last_session.session_id,
      answered: unfinished.last_session.answered_count,
      total: unfinished.last_session.question_count,
    };
  }
  for (const [kind, mode] of [["review", "quiz"], ["learn", "learn"]] as const) {
    const [best] = ranked(
      readiness
        .filter((item) => item[mode].available_now > 0)
        .map((item) => ({ track: item.track, availableNow: item[mode].available_now })),
    );
    if (best !== undefined) return { kind, track: best.track, count: best.availableNow };
  }
  const next = readiness
    .flatMap((item) => [item.quiz.next_available_at_utc, item.learn.next_available_at_utc])
    .filter((value): value is string => value !== null)
    .sort((left, right) => Date.parse(left) - Date.parse(right));
  return { kind: "none", nextAtUtc: next[0] ?? null };
}

/** New cards still allowed today, offered next to a review. */
export function alsoNew(
  readiness: readonly TrackReadiness[],
): { track: DashboardTrack; atMost: number } | null {
  const [best] = ranked(
    readiness
      .filter((item) => item.learn.available_now > 0)
      .map((item) => ({
        track: item.track,
        availableNow: Math.min(item.learn.new_cards, item.learn.remaining_new_quota),
      }))
      .filter((item) => item.availableNow > 0),
  );
  return best === undefined ? null : { track: best.track, atMost: best.availableNow };
}
