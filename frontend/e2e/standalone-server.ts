import { readFile } from "node:fs/promises";
import type { IncomingMessage, ServerResponse } from "node:http";
import type { Plugin } from "vite";

const FRONTEND = new URL("../../custom_components/locklearn/frontend/", import.meta.url);
const TYPES: Record<string, string> = {
  js: "text/javascript",
  css: "text/css",
  png: "image/png",
  woff2: "font/woff2",
  webp: "image/webp",
};

/**
 * Development only: serves the built standalone app as the integration does
 * (`standalone.py`), with a minimal Home Assistant sign-in. A `ll-release` cookie
 * stands for another release.
 */
export const standaloneServer: Plugin = {
  name: "locklearn-standalone",
  configureServer(server) {
    server.middlewares.use((request, response, next) => {
      handle(request, response, next).catch(next);
    });
  },
};

const text = (name: string) => readFile(new URL(name, FRONTEND), "utf8");

async function handle(
  request: IncomingMessage,
  response: ServerResponse,
  next: () => void,
): Promise<void> {
  const url = new URL(request.url ?? "/", "http://localhost");
  const send = (status: number, type: string, body: string | Buffer) => {
    response.statusCode = status;
    response.setHeader("Content-Type", type);
    response.setHeader("Cache-Control", "no-cache");
    response.end(body);
  };

  if (url.pathname.startsWith("/locklearn_static/")) {
    const name = url.pathname.slice("/locklearn_static/".length);
    if (!/^((fonts|pictograms)\/)?[\w.-]+$/.test(name)) return send(404, "text/plain", "");
    const type = TYPES[name.split(".").pop() ?? ""] ?? "application/octet-stream";
    return send(200, type, await readFile(new URL(name, FRONTEND)));
  }
  if (url.pathname === "/auth/authorize") {
    const back = new URL(url.searchParams.get("redirect_uri") ?? "");
    back.searchParams.set("code", "e2e-code");
    back.searchParams.set("state", url.searchParams.get("state") ?? "");
    response.statusCode = 302;
    response.setHeader("Location", back.href);
    response.end();
    return;
  }
  if (url.pathname === "/auth/revoke") return send(200, "text/plain", "");
  if (url.pathname === "/auth/token") {
    let body = "";
    for await (const chunk of request) body += String(chunk);
    if (new URLSearchParams(body).get("refresh_token") === "revoked") {
      return send(400, "application/json", '{"error":"invalid_grant"}');
    }
    return send(
      200,
      "application/json",
      JSON.stringify({ access_token: "e2e-access", refresh_token: "e2e-refresh", expires_in: 1800 }),
    );
  }
  if (!url.pathname.startsWith("/locklearn_app/")) return next();

  const release = /ll-release=(\w+)/.exec(request.headers.cookie ?? "")?.[1] ?? "1";
  const asset = (name: string) => `/locklearn_static/${name}?v=${release}`;
  const assets = ["locklearn-app.js", "locklearn-panel.js", "app.css"].map(asset);
  const path = url.pathname.slice("/locklearn_app/".length);
  if (path === "service-worker") {
    const shell = {
      version: release,
      page: "/locklearn_app/",
      assets,
      fonts: "/locklearn_static/fonts/",
    };
    return send(
      200,
      "text/javascript",
      `self.__LOCKLEARN_SHELL__=${JSON.stringify(shell)};\n${await text("locklearn-sw.js")}`,
    );
  }
  if (path === "manifest.webmanifest") return send(200, "application/manifest+json", "{}");
  const page = (await text("app.html"))
    .replace("{{APP_URL}}", assets[0])
    .replace("{{PANEL_URL}}", assets[1])
    .replace("{{CSS_URL}}", assets[2]);
  return send(200, "text/html", page);
}
