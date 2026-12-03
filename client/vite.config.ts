import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import { fileURLToPath } from "url";
import { htmlIncludes } from "./vite/htmlIncludes";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react(), htmlIncludes(path.resolve(__dirname, "landing"))],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    rollupOptions: {
      // Two pages: the static landing page at / and the app at /app/.
      input: {
        landing: path.resolve(__dirname, "index.html"),
        app: path.resolve(__dirname, "app/index.html"),
      },
    },
  },
  server: {
    port: 5173,
    proxy: {
      // Overridable so the E2E run (playwright.config.ts) can point its own
      // vite instance at the test backend on 3002 instead of the dev backend.
      "/api": process.env.API_PROXY_TARGET ?? "http://localhost:3001",
    },
  },
});
