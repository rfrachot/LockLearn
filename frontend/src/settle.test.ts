import { describe, expect, it } from "vitest";

import type { HomeAssistantLike } from "./protocol";
import { ScreenSettler } from "./settle";

function frames() {
  const queue: (() => void)[] = [];
  return {
    frame: (callback: () => void) => void queue.push(callback),
    run: (count: number) => {
      for (let index = 0; index < count; index += 1) queue.shift()?.();
    },
  };
}

describe("a new screen", () => {
  it("is shown after the last of its first answers", async () => {
    const answers: ((value: unknown) => void)[] = [];
    const hass = {
      language: "fr",
      callWS: () => new Promise((resolve) => answers.push(resolve)),
    } as unknown as HomeAssistantLike;
    const settler = new ScreenSettler();
    const tracked = settler.track(hass)!;
    expect(tracked.language).toBe("fr");
    expect(settler.track(hass)).toBe(tracked);

    const { frame, run } = frames();
    let shown = 0;
    const first = tracked.callWS({ type: "a" });
    settler.wait(() => (shown += 1), frame, () => 0);
    run(5);
    expect(shown).toBe(0);
    answers[0]("one");
    expect(await first).toBe("one");
    run(2);
    expect(shown).toBe(1);
  });

  it("does not wait for ever, nor for a screen already left", () => {
    const hass = { callWS: () => new Promise(() => undefined) } as unknown as HomeAssistantLike;
    const settler = new ScreenSettler();
    void settler.track(hass)!.callWS({ type: "slow" });
    const { frame, run } = frames();
    const shown: string[] = [];
    let now = 0;
    settler.wait(() => shown.push("left"), frame, () => now);
    settler.wait(() => shown.push("current"), frame, () => now);
    run(3);
    now = 10_000;
    run(3);
    expect(shown).toEqual(["current"]);
  });
});
