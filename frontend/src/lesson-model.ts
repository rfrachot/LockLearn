import { formatDate } from "./exercise-model";
import type { TranslationKey, UiLanguage } from "./i18n";
import type { ContentValidity, LessonCard } from "./protocol";

type Say = (key: TranslationKey, values?: Record<string, string | number>) => string;

/** "2026 edition · valid until 31 December 2026": what a learner needs to know, or nothing. */
export function validityText(
  validity: ContentValidity | null | undefined,
  locale: UiLanguage,
  t: Say,
): string {
  if (!validity) return "";
  const parts: string[] = [];
  if (validity.edition) parts.push(t("validity.edition", { name: validity.edition }));
  const { status, valid_from: from, valid_until: until } = validity;
  if (status === "upcoming" && from) {
    parts.push(t("validity.upcoming", { date: formatDate(from, locale) }));
  } else if (status === "ended" && until) {
    parts.push(t("validity.ended", { date: formatDate(until, locale) }));
  } else if (until) {
    parts.push(t("validity.until", { date: formatDate(until, locale) }));
  } else if (from) {
    parts.push(t("validity.from", { date: formatDate(from, locale) }));
  }
  return parts.join(" · ");
}

export function readValidity(value: unknown): ContentValidity | undefined {
  return typeof value === "object" && value !== null && "status" in value
    ? (value as ContentValidity)
    : undefined;
}

export interface LessonPractice {
  mode: "learn" | "quiz";
  cardKeys: string[];
}

/** New cards and cards being learned first, then the ones to review now. */
export function lessonPractice(
  cards: readonly LessonCard[],
  now = Date.now(),
): LessonPractice | undefined {
  const due = (card: LessonCard) =>
    card.next_due_at_utc !== null && Date.parse(card.next_due_at_utc) <= now;
  const learn = cards.filter(
    (card) =>
      card.state === "new" || (["learning", "relearning"].includes(card.state) && due(card)),
  );
  if (learn.length > 0) return { mode: "learn", cardKeys: learn.map((card) => card.card_key) };
  const review = cards.filter((card) => card.state === "review" && due(card));
  return review.length === 0
    ? undefined
    : { mode: "quiz", cardKeys: review.map((card) => card.card_key) };
}

/** Where to go back to: the first block on screen, as a share of the section. */
export function sharePosition(first: number, count: number): number {
  return count <= 1 ? 0 : Math.min(1, Math.max(0, first / count));
}

export function blockAt(position: number, count: number): number {
  return Math.min(Math.max(0, count - 1), Math.max(0, Math.round(position * count)));
}
