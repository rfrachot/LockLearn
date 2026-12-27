import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";

const source = (name: string) => fileURLToPath(new URL(`./src/${name}`, import.meta.url));

// Scripts of the standalone app (ADR-0060). They share no code, so each one is a
// single file; the service worker must be one. The panel has its own build.
export default defineConfig({
  build: {
    lib: {
      entry: { "locklearn-app": source("locklearn-app.ts"), "locklearn-sw": source("service-worker.ts") },
      formats: ["es"],
      fileName: (_format, name) => `${name}.js`,
    },
    outDir: fileURLToPath(new URL("../custom_components/locklearn/frontend", import.meta.url)),
    emptyOutDir: false,
  },
});
