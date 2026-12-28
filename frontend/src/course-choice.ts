import type { DashboardResponse, DashboardTrack } from "./protocol";

/** The Track chosen for every screen: a device preference, one per Profile. */
const storageKey = (profileId: string) => `locklearn:course:${profileId}`;

// Browser storage can be blocked: the choice then lasts for the page only.
export function readCourse(profileId: string): string {
  try {
    return globalThis.localStorage?.getItem(storageKey(profileId)) ?? "";
  } catch {
    return "";
  }
}

export function saveCourse(profileId: string, trackId: string): void {
  try {
    if (trackId === "") globalThis.localStorage?.removeItem(storageKey(profileId));
    else globalThis.localStorage?.setItem(storageKey(profileId), trackId);
  } catch {
    // Nothing to do: see above.
  }
}

/** The chosen Track, or undefined for all: a paused or deleted one no longer counts. */
export function chosenCourse(
  dashboard: DashboardResponse | undefined,
  trackId: string,
): DashboardTrack | undefined {
  const tracks = dashboard?.tracks ?? [];
  return tracks.length < 2 ? undefined : tracks.find((track) => track.track_id === trackId);
}

/** What the screens receive: the whole dashboard, or the chosen Track alone. */
export function dashboardFor(
  dashboard: DashboardResponse | undefined,
  trackId: string,
): DashboardResponse | undefined {
  const course = chosenCourse(dashboard, trackId);
  return dashboard === undefined || course === undefined
    ? dashboard
    : { ...dashboard, tracks: [course] };
}
