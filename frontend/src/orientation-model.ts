import { CATALOG, type TranslationKey, type UiLanguage } from "./i18n";
import type {
  OrientationAnswers,
  OrientationQuestion,
  OrientationSetting,
  QuizFormat,
  VisibleProfile,
} from "./protocol";

export const ORIENTATION_SETTINGS_KEY = "_locklearn_orientation";

type Translate = (key: TranslationKey) => string;

/** Settings that only support another one: naming them would confuse. */
const INTERNAL_SETTINGS = new Set([
  "scheduler.default_learning_count",
  "scheduler.default_quiz_count",
]);

export function visibleQuestions(
  questions: readonly OrientationQuestion[],
  answers: OrientationAnswers,
): OrientationQuestion[] {
  return questions.filter((question) => {
    if (question.only_if === null) return true;
    const answer = answers[question.only_if.question];
    return answer !== undefined && question.only_if.answers.includes(answer);
  });
}

/** One question to change, with the ones that depend on its answer. */
export function questionsToAsk(
  questions: readonly OrientationQuestion[],
  answers: OrientationAnswers,
  only: string | null,
): OrientationQuestion[] {
  const visible = visibleQuestions(questions, answers);
  if (only === null) return visible;
  return visible.filter(
    (question) => question.id === only || question.only_if?.question === only,
  );
}

/** The child wording when there is one, the general wording otherwise. */
export function wordingKey(key: string, child: boolean): TranslationKey {
  const childKey = `${key}.child`;
  return (child && childKey in CATALOG.en ? childKey : key) as TranslationKey;
}

export function shownSettings(
  settings: readonly OrientationSetting[],
  question: string,
): OrientationSetting[] {
  return settings.filter(
    (setting) => setting.because === question && !INTERNAL_SETTINGS.has(setting.key),
  );
}

export function formatDate(value: string, locale: UiLanguage): string {
  const date = new Date(`${value}T12:00:00Z`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" }).format(date);
}

function hours(value: unknown): { start: string; end: string } | null {
  if (typeof value !== "object" || value === null) return null;
  const { start, end } = value as Record<string, unknown>;
  return typeof start === "string" && typeof end === "string" ? { start, end } : null;
}

/** What a setting means, in a short plain phrase. */
export function describeSetting(
  key: string,
  value: unknown,
  t: Translate,
  locale: UiLanguage,
): string {
  const number = (one: TranslationKey, many: TranslationKey): string =>
    t(value === 1 ? one : many).replace("{n}", String(value));
  const between = (text: TranslationKey, range: { start: string; end: string } | null): string =>
    range === null
      ? t("orientation.effect.none")
      : t(text).replace("{start}", range.start).replace("{end}", range.end);

  if (value === null || value === undefined) {
    return t(
      key === "learning_preferences.exam_date"
        ? "orientation.effect.noExamDate"
        : "orientation.effect.none",
    );
  }
  switch (key) {
    case "max_new_per_day_cards":
      return number("orientation.effect.newCard", "orientation.effect.newCards");
    case "session_length_cards":
      return number("orientation.effect.sessionCard", "orientation.effect.sessionCards");
    case "daily_push_budget":
      return value === 0
        ? t("orientation.effect.noReminder")
        : number("orientation.effect.reminder", "orientation.effect.reminders");
    case "scheduler.active_windows":
      return between(
        "orientation.effect.window",
        Array.isArray(value) ? hours(value[0]) : null,
      );
    case "quiet_hours":
      return between("orientation.effect.quiet", hours(value));
    case "learning_preferences.session_notice_minutes":
      return number("orientation.effect.notice", "orientation.effect.notice");
    case "learning_preferences.exam_date":
      return t("orientation.effect.examDate").replace(
        "{date}",
        formatDate(String(value), locale),
      );
    default: {
      const name = `orientation.effect.${key.split(".").at(-1)}.${String(value)}`;
      return name in CATALOG.en ? t(name as TranslationKey) : String(value);
    }
  }
}

export function preferredQuizFormat(profile: VisibleProfile | undefined): QuizFormat {
  const preferences = profile?.settings?.learning_preferences;
  const format =
    typeof preferences === "object" && preferences !== null
      ? (preferences as Record<string, unknown>).quiz_format
      : undefined;
  return format === "mcq" || format === "free_text" ? format : "mixed";
}

/** An owner is invited once; everyone else has nothing to answer. */
export function canInviteToOrientation(profile: VisibleProfile | undefined): boolean {
  return (
    profile?.role === "owner" &&
    profile.settings !== undefined &&
    !(ORIENTATION_SETTINGS_KEY in profile.settings)
  );
}
