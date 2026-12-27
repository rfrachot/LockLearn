import { describe, expect, it } from "vitest";

import { alsoNew, homeAction, type TrackReadiness } from "./home-model";
import type { DashboardResponse, DashboardTrack, SessionAvailability } from "./protocol";

const track = (id: string, patch: Partial<DashboardTrack> = {}): DashboardTrack => ({
  track_id: id,
  name: id,
  priority: 1,
  source_language: "ja",
  target_language: "fr",
  due_today: 0,
  recent_verified_retention: null,
  recent_verified_accuracy: { correct: 0, total: 0, accuracy: null },
  states: {},
  last_session: null,
  next_notification: null,
  ...patch,
});

const session = (type: string, status: string, at: string): DashboardTrack["last_session"] => ({
  session_id: `${type}-${at}`,
  session_type: type,
  status,
  question_count: 5,
  answered_count: 2,
  started_at_utc: at,
  last_activity_at_utc: at,
  completed_at_utc: null,
});

const ready = (
  item: DashboardTrack,
  quiz: Partial<SessionAvailability>,
  learn: Partial<SessionAvailability>,
): TrackReadiness => {
  const base = {
    available_now: 0,
    new_cards: 0,
    remaining_new_quota: 0,
    next_available_at_utc: null,
  } as SessionAvailability;
  return { track: item, quiz: { ...base, ...quiz }, learn: { ...base, ...learn } };
};

const dashboard = (...tracks: DashboardTrack[]) => ({ tracks }) as DashboardResponse;

describe("home action", () => {
  it("resumes the latest unfinished session before anything else", () => {
    const old = track("old", {
      last_session: session("learn", "active", "2026-09-01T08:00:00+00:00"),
    });
    const recent = track("recent", {
      last_session: session("quiz", "paused", "2026-09-02T08:00:00+00:00"),
    });
    const action = homeAction(dashboard(old, recent), [ready(old, { available_now: 9 }, {})]);
    expect(action).toMatchObject({ kind: "resume", track: recent, mode: "quiz" });
  });

  it("ignores a session prepared without any card", () => {
    const last = session("quiz", "active", "2026-09-02T08:00:00+00:00");
    const empty = track("empty", { last_session: last && { ...last, question_count: 0 } });
    expect(homeAction(dashboard(empty), []).kind).toBe("none");
  });

  it("does not resume a finished session or an exam", () => {
    const done = track("done", {
      last_session: session("quiz", "completed", "2026-09-01T08:00:00+00:00"),
    });
    const exam = track("exam", {
      last_session: session("exam", "active", "2026-09-01T08:00:00+00:00"),
    });
    expect(homeAction(dashboard(done, exam), []).kind).toBe("none");
  });

  it("puts due reviews before learning, whatever the Track priority", () => {
    const first = track("first", { priority: 3 });
    const second = track("second");
    const action = homeAction(dashboard(first, second), [
      ready(first, {}, { available_now: 10 }),
      ready(second, { available_now: 2 }, { available_now: 2 }),
    ]);
    expect(action).toEqual({ kind: "review", track: second, count: 2 });
  });

  it("follows the Track priority between equal actions", () => {
    const main = track("main", { priority: 3 });
    const other = track("other", { priority: 1 });
    const action = homeAction(dashboard(other, main), [
      ready(other, {}, { available_now: 10 }),
      ready(main, {}, { available_now: 1 }),
    ]);
    expect(action).toEqual({ kind: "learn", track: main, count: 1 });
  });

  it("gives the earliest next time when nothing is ready", () => {
    const item = track("item");
    const action = homeAction(dashboard(item), [
      ready(
        item,
        { next_available_at_utc: "2026-09-02T08:00:00+00:00" },
        { next_available_at_utc: "2026-09-02T09:00:00+02:00" },
      ),
    ]);
    expect(action).toEqual({ kind: "none", nextAtUtc: "2026-09-02T09:00:00+02:00" });
  });
});

describe("new cards next to a review", () => {
  it("never announces more than the daily quota or the cards left", () => {
    const item = track("item");
    const learn = { available_now: 10, new_cards: 40, remaining_new_quota: 3 };
    expect(alsoNew([ready(item, {}, learn)])).toEqual({ track: item, atMost: 3 });
    expect(alsoNew([ready(item, {}, { ...learn, remaining_new_quota: 0 })])).toBeNull();
    expect(alsoNew([ready(item, {}, { ...learn, available_now: 0 })])).toBeNull();
  });
});
