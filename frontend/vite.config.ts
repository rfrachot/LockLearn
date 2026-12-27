import { readFile } from "node:fs/promises";
import { basename } from "node:path";
import { fileURLToPath, URL } from "node:url";
import { defineConfig, type Plugin } from "vite";

import { standaloneServer } from "./e2e/standalone-server";

// The bundle finds its fonts and pictograms next to itself. In development the module
// lives in `src/`, so the dev server answers these addresses from the shipped files.
const devAssets: Plugin = {
  name: "locklearn-dev-assets",
  configureServer(server) {
    for (const [folder, extension, type] of [
      ["fonts", ".woff2", "font/woff2"],
      ["pictograms", ".webp", "image/webp"],
    ]) {
      server.middlewares.use(`/src/${folder}/`, (request, response, next) => {
        const name = basename((request.url ?? "").split("?")[0]);
        if (!name.endsWith(extension)) return next();
        const file = new URL(
          `../custom_components/locklearn/frontend/${folder}/${name}`,
          import.meta.url,
        );
        readFile(file).then(
          (body) => {
            response.setHeader("Content-Type", type);
            response.end(body);
          },
          () => next(),
        );
      });
    }
  },
};

export default defineConfig({
  plugins: [devAssets, standaloneServer],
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
