import { readFile } from "node:fs/promises";
import { basename } from "node:path";
import { fileURLToPath, URL } from "node:url";
import { defineConfig, type Plugin } from "vite";

import { standaloneServer } from "./e2e/standalone-server";

// The bundle finds its fonts next to itself. In development the module lives in
// `src/`, so the dev server answers `/src/fonts/` from the shipped files.
const devFonts: Plugin = {
  name: "locklearn-dev-fonts",
  configureServer(server) {
    server.middlewares.use("/src/fonts/", (request, response, next) => {
      const name = basename((request.url ?? "").split("?")[0]);
      if (!name.endsWith(".woff2")) return next();
      const file = new URL(`../custom_components/locklearn/frontend/fonts/${name}`, import.meta.url);
      readFile(file).then(
        (body) => {
          response.setHeader("Content-Type", "font/woff2");
          response.end(body);
        },
        () => next(),
      );
    });
  },
};

export default defineConfig({
  plugins: [devFonts, standaloneServer],
  server: {
    // Development only: the drawing playground calls the local evaluator.
    // `npm run playground` starts both.
    proxy: {
      "/drawing-api": {
        target: "http://127.0.0.1:8765",
        rewrite: (path) => path.replace(/^\/drawing-api/, ""),
      },
    },
  },
  build: {
    lib: {
      entry: fileURLToPath(new URL("./src/locklearn-panel.ts", import.meta.url)),
      formats: ["es"],
      fileName: () => "locklearn-panel.js",
    },
    outDir: fileURLToPath(new URL("../custom_components/locklearn/frontend", import.meta.url)),
    emptyOutDir: false,
  },
});
