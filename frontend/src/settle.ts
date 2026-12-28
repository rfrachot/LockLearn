import type { HomeAssistantLike } from "./protocol";

/** Beyond this, a screen that says "Loading…" is better than an empty one. */
const LONGEST_WAIT_MS = 600;

/**
 * Tells when the first answers of a new screen have arrived, so that it can be shown
 * once, complete, instead of filling up and moving under the eyes.
 */
export class ScreenSettler {
  private pending = 0;
  private generation = 0;
  private readonly tracked = new WeakMap<HomeAssistantLike, HomeAssistantLike>();

  /** The same connection, with its commands counted. One result per `hass` object. */
  track(hass: HomeAssistantLike | undefined): HomeAssistantLike | undefined {
    if (hass === undefined) return undefined;
    let tracked = this.tracked.get(hass);
    if (tracked === undefined) {
      tracked = Object.create(hass, {
        callWS: {
          value: async <T>(message: Record<string, unknown>): Promise<T> => {
            this.pending += 1;
            try {
              return await hass.callWS<T>(message);
            } finally {
              this.pending -= 1;
            }
          },
        },
      }) as HomeAssistantLike;
      this.tracked.set(hass, tracked);
    }
    return tracked;
  }

  /** Calls `done` once nothing is awaited any more; a later call replaces this one. */
  wait(done: () => void, frame = nextFrame, now = () => performance.now()): void {
    const generation = ++this.generation;
    const deadline = now() + LONGEST_WAIT_MS;
    let quiet = 0;
    const check = () => {
      if (generation !== this.generation) return;
      // Two quiet frames: an answer may lead to a second command.
      quiet = this.pending === 0 ? quiet + 1 : 0;
      if (quiet >= 2 || now() >= deadline) done();
      else frame(check);
    };
    frame(check);
  }
}

/** A hidden page has no frames, and must not stay empty. */
function nextFrame(callback: () => void): void {
  if (typeof requestAnimationFrame === "undefined" || document.hidden) setTimeout(callback, 16);
  else requestAnimationFrame(callback);
}
