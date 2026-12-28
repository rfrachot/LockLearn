import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { DraftKeeper } from "./case-drafts";

describe("drafts of a case", () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it("sends the last text only, once typing stops", async () => {
    const write = vi.fn(async () => undefined);
    const keeper = new DraftKeeper(write, () => undefined, () => undefined);
    keeper.type("a", { x: "1" });
    keeper.type("a", { x: "12" });
    expect(write).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(800);
    expect(write.mock.calls).toEqual([["a", { x: "12" }]]);
    expect(keeper.status).toBe("saved");
    expect(await keeper.flush()).toBe(true);
    expect(write).toHaveBeenCalledTimes(1);
  });

  it("keeps what could not be sent, and tries again", async () => {
    let broken = true;
    const write = vi.fn(async () => {
      if (broken) throw new Error("offline");
    });
    const keeper = new DraftKeeper(write, () => undefined, () => undefined);
    keeper.type("a", { x: "1" });
    expect(await keeper.flush()).toBe(false);
    expect(keeper.status).toBe("failed");
    broken = false;
    expect(await keeper.flush()).toBe(true);
    expect(keeper.status).toBe("saved");
  });

  it("says when the server no longer takes it", async () => {
    const stale = vi.fn();
    const keeper = new DraftKeeper(
      async () => {
        throw Object.assign(new Error("over"), { code: "locklearn/stale_session" });
      },
      () => undefined,
      stale,
    );
    keeper.type("a", { x: "1" });
    await keeper.flush();
    expect(stale).toHaveBeenCalledOnce();
  });

  it("does not send the draft of the question being answered", async () => {
    const write = vi.fn(async () => undefined);
    const keeper = new DraftKeeper(write, () => undefined, () => undefined);
    keeper.type("a", { x: "1" });
    await keeper.before("a");
    keeper.forget("a");
    await vi.advanceTimersByTimeAsync(2000);
    expect(write).not.toHaveBeenCalled();
  });
});
