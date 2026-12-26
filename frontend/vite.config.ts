import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";

export default defineConfig({
  server: {
    // Development only: the drawing playground calls the local evaluator
    // started with `python scripts/drawing_playground.py`.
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
