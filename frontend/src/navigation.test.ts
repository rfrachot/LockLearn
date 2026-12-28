import { describe, expect, it } from "vitest";

import {
  isRouteVisible,
  managementNavigation,
  primaryNavigation,
  primaryRouteOf,
} from "./navigation";
import type { VisibleProfile } from "./protocol";
import { ROUTES } from "./router";

function profile(role: VisibleProfile["role"]): VisibleProfile {
  return {
    profile_id: `profile-${role}`,
    name: role,
    preset: "standard",
    timezone: "Europe/Paris",
    status: "active",
    role,
  };
}

describe("permission-aware navigation", () => {
  it("shows no product routes without any visible Profile", () => {
    expect(primaryNavigation([])).toEqual([]);
    expect(managementNavigation([])).toEqual([]);
    expect(ROUTES.some((route) => isRouteVisible(route, []))).toBe(false);
  });

  it("keeps Settings hidden for viewer/editor-only users", () => {
    const profiles = [profile("viewer"), profile("editor")];
    expect(isRouteVisible("home", profiles)).toBe(true);
    expect(isRouteVisible("sources", profiles)).toBe(true);
    expect(isRouteVisible("settings", profiles)).toBe(false);
    expect(managementNavigation(profiles).map((item) => item.route)).not.toContain("settings");
  });

  it("lets an owner reach every route", () => {
    const profiles = [profile("viewer"), profile("owner")];
    expect(ROUTES.filter((route) => !isRouteVisible(route, profiles))).toEqual([]);
  });

  it("has at most five main destinations, Play among them", () => {
    const routes = primaryNavigation([profile("owner")]).map((item) => item.route);
    expect(routes.length).toBeLessThanOrEqual(5);
    expect(routes).toContain("play");
  });

  it("highlights Review for both quiz and exam, and nothing on management routes", () => {
    expect(primaryRouteOf("quiz")).toBe("quiz");
    expect(primaryRouteOf("exam")).toBe("quiz");
    expect(primaryRouteOf("cases")).toBe("quiz");
    expect(primaryRouteOf("tracks")).toBeNull();
  });

  it("keeps the lessons under Learn", () => {
    expect(primaryRouteOf("lessons")).toBe("learn");
  });
});
