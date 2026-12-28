export const ROUTES = [
  "home",
  "learn",
  "lessons",
  "quiz",
  "exam",
  "cases",
  "draw",
  "play",
  "stats",
  "learning",
  "profiles",
  "tracks",
  "packs",
  "sources",
  "settings",
] as const;

export type RouteName = (typeof ROUTES)[number];

const DEFAULT_ROUTE: RouteName = "home";

const PANEL_BASE = "/locklearn";
/** Address of the standalone app (ADR-0060). */
export const APP_BASE = "/locklearn_app";

function isApp(pathname: string): boolean {
  return pathname === APP_BASE || pathname.startsWith(`${APP_BASE}/`);
}

export function parseRoute(pathname: string): RouteName {
  const trimmed = pathname.replace(/^\/+|\/+$/g, "");
  const segments = trimmed.split("/").filter(Boolean);
  const candidate =
    segments[0] === "locklearn" || isApp(`/${segments[0]}`) ? segments[1] : segments[0];
  return ROUTES.includes(candidate as RouteName)
    ? (candidate as RouteName)
    : DEFAULT_ROUTE;
}

/** Stays under the entry point that is open: the panel or the standalone app. */
export function routePath(
  route: RouteName,
  current: string = globalThis.location?.pathname ?? PANEL_BASE,
): string {
  // The app root keeps its slash: without it, the page leaves the installed app.
  if (isApp(current)) return `${APP_BASE}/${route === "home" ? "" : route}`;
  return route === "home" ? PANEL_BASE : `${PANEL_BASE}/${route}`;
}

export function navigateToRoute(route: RouteName): void {
  const path = routePath(route);
  if (globalThis.location?.pathname === path) return;
  globalThis.history?.pushState({}, "", path);
  globalThis.dispatchEvent?.(new PopStateEvent("popstate"));
}
