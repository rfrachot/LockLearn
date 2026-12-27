import { describe, expect, it } from "vitest";

import {
  activityDays,
  canManageDifficulties,
  difficultTracks,
  evidenceTotals,
  formatPercent,
  recentDaily,
  totalCards,
} from "./stats-model";
import { labelledBars } from "./bar-chart";
import type { DifficultyRecord, StatsDailyRecord } from "./protocol";

function row(
  date: string,
  trackId: string,
  exposures: number,
  verified: number,
): StatsDailyRecord {
  return {
    profile_id: "p1",
    track_id: trackId,
    local_date: date,
    timezone_name: "Europe/Paris",
    utc_offset_minutes: 120,
    policy_version: "1",
    learning_exposures: exposures,
    verified_retrievals: verified,
    self_known: 0,
    verified_correct: verified,
    verified_wrong: 0,
    quiz_total: 0,
    free_text_total: 0,
    hints_used: 0,
    new_cards: 0,
    reviewed_cards: verified,
    relearning_cards: 0,
    leech_cards: 0,
    active_seconds: 0,
  };
}

describe("Progress screen figures", () => {
  it("keeps remediation controls owner/editor only", () => {
    const base = {
      profile_id: "p1",
      name: "Profile",
      preset: "standard",
      timezone: "Europe/Paris",
      status: "active",
    };
    expect(canManageDifficulties({ ...base, role: "owner" })).toBe(true);
    expect(canManageDifficulties({ ...base, role: "editor" })).toBe(true);
    expect(canManageDifficulties({ ...base, role: "viewer" })).toBe(false);
    expect(canManageDifficulties(undefined)).toBe(false);
  });

  it("keeps exposure counts separate from verified retrieval evidence", () => {
    const totals = evidenceTotals([
      row("2026-09-26", "t1", 12, 3),
      row("2026-09-26", "t2", 8, 5),
    ]);

    expect(totals).toEqual({
      exposures: 20,
      verifiedRetrievals: 8,
    });
  });

  it("aggregates tracks by local date before applying the recent-day window", () => {
    const rows = recentDaily([
      row("2026-09-25", "t1", 1, 1),
      row("2026-09-26", "t1", 2, 2),
      row("2026-09-26", "t2", 3, 4),
      row("2026-09-27", "t1", 5, 6),
    ], 2);

    expect(rows.map((item) => item.local_date)).toEqual([
      "2026-09-27",
      "2026-09-26",
    ]);
    expect(rows[1]?.learning_exposures).toBe(5);
    expect(rows[1]?.verified_retrievals).toBe(6);
  });

  it("formats null and fractional ratios without inventing evidence", () => {
    expect(formatPercent(null)).toBe("—");
    expect(formatPercent(0.823)).toBe("82%");
  });

  it("writes percentages the way the language does", () => {
    expect(formatPercent(0.8, "fr")).toMatch(/^80\s%$/);
  });

  it("shows every day of the window, across a month and a year", () => {
    const days = activityDays(
      [row("2026-12-30", "t1", 4, 1), row("2026-12-30", "t2", 1, 1), row("2026-01-01", "t1", 9, 9)],
      "2027-01-02",
      5,
    );
    expect(days.map((day) => day.localDate)).toEqual([
      "2026-12-29",
      "2026-12-30",
      "2026-12-31",
      "2027-01-01",
      "2027-01-02",
    ]);
    expect(days.map((day) => day.exposures)).toEqual([0, 5, 0, 0, 0]);
    expect(days.map((day) => day.verified)).toEqual([0, 2, 0, 0, 0]);
  });

  it("counts every state and offers one targeted session for each Track", () => {
    expect(totalCards({ new: 1, learning: 2, review: 3, relearning: 4, leech: 5 })).toBe(15);
    const items = ["a", "b", "a"].map((track_id) => ({ track_id }) as DifficultyRecord);
    expect(difficultTracks(items).map((item) => item.track_id)).toEqual(["a", "b"]);
  });

  it("labels few bars, and none when everything is zero", () => {
    expect([...labelledBars([2, 9, 4], 0)].sort()).toEqual([0, 1]);
    expect([...labelledBars([0, 0, 0], 0)]).toEqual([]);
    expect([...labelledBars(Array.from({ length: 14 }, (_unused, day) => day), 0)]).toEqual([13]);
  });
});
