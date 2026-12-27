import type {
  DifficultyRecord,
  StatsDailyRecord,
  StatsStateCounts,
  VisibleProfile,
} from "./protocol";

/** Figures of the Progress screen. Everything here comes from the backend read model. */

export const ACTIVITY_DAYS = 14;
/** Below this number of verified recalls, a percentage says little. */
export const FEW_RECALLS = 10;

export function formatPercent(value: number | null, locale = "en"): string {
  return value === null
    ? "—"
    : new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 }).format(value);
}

export function recentDaily(rows: StatsDailyRecord[], limit = ACTIVITY_DAYS): StatsDailyRecord[] {
  if (limit <= 0) return [];
  const byDate = new Map<string, StatsDailyRecord>();
  for (const row of rows) {
    const existing = byDate.get(row.local_date);
    if (existing === undefined) {
      byDate.set(row.local_date, { ...row });
      continue;
    }
    existing.learning_exposures += row.learning_exposures;
    existing.verified_retrievals += row.verified_retrievals;
    existing.self_known += row.self_known;
    existing.verified_correct += row.verified_correct;
    existing.verified_wrong += row.verified_wrong;
    existing.quiz_total += row.quiz_total;
    existing.free_text_total += row.free_text_total;
    existing.hints_used += row.hints_used;
    existing.new_cards += row.new_cards;
    existing.reviewed_cards += row.reviewed_cards;
    existing.relearning_cards += row.relearning_cards;
    existing.leech_cards += row.leech_cards;
    existing.active_seconds += row.active_seconds;
  }
  return [...byDate.values()]
    .sort((left, right) => left.local_date.localeCompare(right.local_date))
    .slice(-limit)
    .reverse();
}

export function evidenceTotals(rows: StatsDailyRecord[]): {
  exposures: number;
  verifiedRetrievals: number;
} {
  return {
    exposures: rows.reduce((sum, row) => sum + row.learning_exposures, 0),
    verifiedRetrievals: rows.reduce((sum, row) => sum + row.verified_retrievals, 0),
  };
}

export interface ActivityDay {
  localDate: string;
  exposures: number;
  verified: number;
}

/** Every calendar day up to today, oldest first: a day without activity counts zero. */
export function activityDays(
  rows: StatsDailyRecord[],
  today: string,
  days = ACTIVITY_DAYS,
): ActivityDay[] {
  const byDate = new Map(recentDaily(rows, rows.length).map((row) => [row.local_date, row]));
  const last = Date.parse(`${today}T00:00:00Z`);
  return Array.from({ length: days }, (_unused, index) => {
    const localDate = new Date(last - (days - 1 - index) * 86_400_000).toISOString().slice(0, 10);
    const row = byDate.get(localDate);
    return {
      localDate,
      exposures: row?.learning_exposures ?? 0,
      verified: row?.verified_retrievals ?? 0,
    };
  });
}

/** A local date is a calendar day: it is never moved to another time zone. */
export function formatDay(
  localDate: string,
  locale: string,
  options: Intl.DateTimeFormatOptions,
): string {
  return new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" }).format(
    new Date(`${localDate}T00:00:00Z`),
  );
}

export type CardState = keyof StatsStateCounts;

/** Fixed order, so that a state keeps its place and its colour. */
export const CARD_STATES: readonly CardState[] = [
  "new",
  "learning",
  "review",
  "relearning",
  "leech",
];

export function totalCards(states: StatsStateCounts): number {
  return CARD_STATES.reduce((sum, state) => sum + states[state], 0);
}

export function canManageDifficulties(profile: VisibleProfile | undefined): boolean {
  return profile?.role === "owner" || profile?.role === "editor";
}

/** A targeted session belongs to one Track: one entry for each Track concerned. */
export function difficultTracks(items: readonly DifficultyRecord[]): DifficultyRecord[] {
  return [...new Map(items.map((item) => [item.track_id, item])).values()];
}
