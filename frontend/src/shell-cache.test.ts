import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { APP_STRINGS } from "./app-strings";
import { parseRoute, routePath } from "./router";
import { ACTIVATE_MESSAGE, classify, type ShellConfig } from "./shell-cache";

const ORIGIN = "https://ha.example";
const shell: ShellConfig = {
  version: "1",
  page: "/locklearn_app/",
  assets: ["/locklearn_static/locklearn-panel.js?v=1"],
  fonts: "/locklearn_static/fonts/",
};
const kind = (path: string, mode = "cors", method = "GET") =>
  classify({ method, mode, url: new URL(path, ORIGIN).href }, shell, ORIGIN);

describe("service worker rules", () => {
  it("handles the shell only", () => {
    expect(kind("/locklearn_app/learn", "navigate")).toBe("page");
    expect(kind("/locklearn_static/locklearn-panel.js?v=1")).toBe("asset");
    expect(kind("/locklearn_static/fonts/a.woff2")).toBe("asset");
  });

  it("leaves everything else to the network", () => {
    expect(kind("/auth/token", "cors", "POST")).toBe("other");
    expect(kind("/auth/authorize", "navigate")).toBe("other");
    expect(kind("/locklearn", "navigate")).toBe("other");
    expect(kind("/api/websocket")).toBe("other");
    expect(kind("/api/locklearn/profile-export/abc")).toBe("other");
    expect(kind("/locklearn_static/locklearn-panel.js?v=2")).toBe("other");
    expect(kind("https://other.example/locklearn_app/", "navigate")).toBe("other");
  });

  it("shares the activation message with the page", () => {
    const page = readFileSync(new URL("./app-update.ts", import.meta.url), "utf8");
    expect(page).toContain(`"${ACTIVATE_MESSAGE}"`);
  });
});

describe("standalone routes", () => {
  it("reads and writes routes under the entry point that is open", () => {
    expect(parseRoute("/locklearn_app/")).toBe("home");
    expect(parseRoute("/locklearn_app/stats")).toBe("stats");
    expect(routePath("stats", "/locklearn_app/")).toBe("/locklearn_app/stats");
    expect(routePath("home", "/locklearn_app/stats")).toBe("/locklearn_app/");
    expect(routePath("home", "/locklearn/stats")).toBe("/locklearn");
  });
});

it("has every sign-in text in both languages", () => {
  expect(Object.keys(APP_STRINGS.fr).sort()).toEqual(Object.keys(APP_STRINGS.en).sort());
});
