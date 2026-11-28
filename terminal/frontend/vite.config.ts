/// <reference types="vitest" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { viteSingleFile } from "vite-plugin-singlefile";

const backend = process.env.TERMINAL_BACKEND ?? "http://127.0.0.1:6901";

// `vite build` builds the UI served by the terminal server.
// `vite build --mode standalone` builds one self-contained HTML file that runs the
// demo engine in the browser, with no server (see src/standalone/).
export default defineConfig(({ mode }) => {
  const standalone = mode === "standalone";
  return {
    plugins: standalone ? [react(), viteSingleFile()] : [react()],
    base: "./",
    publicDir: standalone ? false : "public",
    build: {
      outDir: standalone ? "dist-standalone" : "../backend/odp_terminal/static",
      emptyOutDir: true,
      chunkSizeWarningLimit: 1500,
    },
    server: {
      port: 5173,
      proxy: {
        "/terminal/ws": { target: backend.replace("http", "ws"), ws: true },
        "/terminal": backend,
        "/odp": backend,
      },
    },
    test: { environment: "node" },
  };
});
