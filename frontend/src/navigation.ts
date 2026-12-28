import type { TranslationKey } from "./i18n";
import type { ICONS } from "./icons";
import type { VisibleProfile } from "./protocol";
import type { RouteName } from "./router";

export interface NavigationItem {
  route: RouteName;
  labelKey: TranslationKey;
}

export interface PrimaryItem extends NavigationItem {
  icon: keyof typeof ICONS;
}

/** The five destinations of the main navigation (UX-R.2): never more. */
const PRIMARY: readonly PrimaryItem[] = [
  { route: "home", labelKey: "nav.home", icon: "home" },
  { route: "learn", labelKey: "nav.learn", icon: "learn" },
  { route: "quiz", labelKey: "nav.review", icon: "review" },
  { route: "play", labelKey: "nav.play", icon: "play" },
  { route: "stats", labelKey: "nav.progress", icon: "progress" },
];

/** The ways to review, all under "Review". The cases show when a Pack has some. */
export const REVIEW_MODES: readonly NavigationItem[] = [
  { route: "quiz", labelKey: "nav.quiz" },
  { route: "exam", labelKey: "nav.exam" },
  { route: "cases", labelKey: "nav.cases" },
  { route: "draw", labelKey: "nav.draw" },
];

/** Both under the "Learn" destination, shown when a Pack has lessons. */
export const LEARN_MODES: readonly NavigationItem[] = [
  { route: "learn", labelKey: "nav.cards" },
  { route: "lessons", labelKey: "nav.lessons" },
];

const MANAGEMENT: readonly NavigationItem[] = [
  { route: "learning", labelKey: "nav.learning" },
  { route: "profiles", labelKey: "nav.profiles" },
  { route: "tracks", labelKey: "nav.tracks" },
  { route: "packs", labelKey: "nav.packs" },
  { route: "sources", labelKey: "nav.sources" },
];

const OWNER_ONLY: readonly NavigationItem[] = [
  { route: "settings", labelKey: "nav.settings" },
];

export function primaryNavigation(profiles: readonly VisibleProfile[]): readonly PrimaryItem[] {
  return profiles.length === 0 ? [] : PRIMARY;
}

export function managementNavigation(
  profiles: readonly VisibleProfile[],
): readonly NavigationItem[] {
  if (profiles.length === 0) return [];
  return profiles.some((profile) => profile.role === "owner")
    ? [...MANAGEMENT, ...OWNER_ONLY]
    : MANAGEMENT;
}

/** The highlighted destination, or null on a management route. */
export function primaryRouteOf(route: RouteName): RouteName | null {
  if (REVIEW_MODES.some((mode) => mode.route === route)) return "quiz";
  if (route === "lessons") return "learn";
  return PRIMARY.some((item) => item.route === route) ? route : null;
}

export function isRouteVisible(
  route: RouteName,
  profiles: readonly VisibleProfile[],
): boolean {
  if (profiles.length === 0) return false;
  return (
    primaryRouteOf(route) !== null ||
    managementNavigation(profiles).some((item) => item.route === route)
  );
}
