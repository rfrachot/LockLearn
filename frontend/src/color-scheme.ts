/** Light/dark choice: a device preference, not Profile data (ADR-0059). */
export const SCHEME_PREFERENCES = ["auto", "light", "dark"] as const;
export type SchemePreference = (typeof SCHEME_PREFERENCES)[number];

const STORAGE_KEY = "locklearn:color-scheme";

export function parseSchemePreference(value: unknown): SchemePreference {
  return SCHEME_PREFERENCES.find((preference) => preference === value) ?? "auto";
}

// Browser storage can be blocked: the preference then lasts for the page only.
export function readSchemePreference(): SchemePreference {
  try {
    return parseSchemePreference(globalThis.localStorage?.getItem(STORAGE_KEY));
  } catch {
    return "auto";
  }
}

export function saveSchemePreference(preference: SchemePreference): void {
  try {
    if (preference === "auto") globalThis.localStorage?.removeItem(STORAGE_KEY);
    else globalThis.localStorage?.setItem(STORAGE_KEY, preference);
  } catch {
    // Nothing to do: see above.
  }
}

export function applySchemePreference(host: HTMLElement, preference: SchemePreference): void {
  if (preference === "auto") delete host.dataset.scheme;
  else host.dataset.scheme = preference;
}
