import { describe, expect, it } from "vitest";

import { needsHaMenuButton, toggleHaMenu } from "./ha-menu";

describe("Home Assistant menu button", () => {
  it("shows when the sidebar is not on screen", () => {
    expect(needsHaMenuButton(true, {})).toBe(true);
    expect(needsHaMenuButton(false, { dockedSidebar: "always_hidden" })).toBe(true);
  });

  it("stays hidden with a docked sidebar, in kiosk mode and outside Home Assistant", () => {
    expect(needsHaMenuButton(false, { dockedSidebar: "docked" })).toBe(false);
    expect(needsHaMenuButton(true, { kioskMode: true })).toBe(false);
    expect(needsHaMenuButton(undefined, {})).toBe(false);
    expect(needsHaMenuButton(true, undefined)).toBe(false);
  });

  it("sends an event that leaves the panel shadow root", () => {
    const target = new EventTarget();
    let event: Event | undefined;
    target.addEventListener("hass-toggle-menu", (received) => (event = received));
    toggleHaMenu(target);
    expect(event?.bubbles).toBe(true);
    expect(event?.composed).toBe(true);
  });
});
