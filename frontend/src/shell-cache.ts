/** Rules of the service worker, apart from it: the worker file must export nothing. */
export interface ShellConfig {
  version: string;
  page: string;
  assets: string[];
  fonts: string;
}

export const CACHE_PREFIX = "locklearn-shell-";
export const ACTIVATE_MESSAGE = "locklearn-activate-update";

export type ShellRequest = "page" | "asset" | "other";

/** What to do with a request; everything that is not the shell is left alone. */
export function classify(
  request: { method: string; mode: string; url: string },
  shell: ShellConfig,
  origin: string,
): ShellRequest {
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== origin) return "other";
  if (request.mode === "navigate") return url.pathname.startsWith(shell.page) ? "page" : "other";
  if (shell.assets.includes(url.pathname + url.search)) return "asset";
  return url.pathname.startsWith(shell.fonts) ? "asset" : "other";
}
