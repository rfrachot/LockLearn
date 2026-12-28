import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { chosenCourse, dashboardFor, readCourse, saveCourse } from "./course-choice";
import type { DashboardResponse } from "./protocol";

const dashboard = (...ids: string[]) =>
  ({ tracks: ids.map((track_id) => ({ track_id })) }) as unknown as DashboardResponse;

describe("course choice", () => {
  beforeEach(() => {
    const kept = new Map<string, string>();
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => kept.get(key) ?? null,
      setItem: (key: string, value: string) => void kept.set(key, value),
      removeItem: (key: string) => void kept.delete(key),
    });
  });
  afterEach(() => vi.unstubAllGlobals());

  it("keeps one Track, or all of them unchanged", () => {
    const both = dashboard("a", "b");
    expect(dashboardFor(both, "b")?.tracks.map((track) => track.track_id)).toEqual(["b"]);
    expect(dashboardFor(both, "")).toBe(both);
    expect(dashboardFor(undefined, "b")).toBeUndefined();
  });

  it("forgets a Track that is no longer there, and a choice of one", () => {
    expect(chosenCourse(dashboard("a", "b"), "gone")).toBeUndefined();
    expect(chosenCourse(dashboard("a"), "a")).toBeUndefined();
  });

  it("remembers a choice for each Profile", () => {
    saveCourse("one", "a");
    expect(readCourse("one")).toBe("a");
    expect(readCourse("two")).toBe("");
    saveCourse("one", "");
    expect(readCourse("one")).toBe("");
  });

  it("works without browser storage", () => {
    vi.stubGlobal("localStorage", {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("blocked");
      },
    });
    expect(() => saveCourse("one", "a")).not.toThrow();
    expect(readCourse("one")).toBe("");
  });
});
