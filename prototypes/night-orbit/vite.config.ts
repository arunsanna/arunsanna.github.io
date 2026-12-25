import { defineConfig } from "vite";
import { fill } from "./src/html";

export default defineConfig({
  base: "./",
  plugins: [{ name: "static-content", transformIndexHtml: { order: "pre", handler: fill } }],
  worker: { format: "es" },
  build: { target: "es2022", chunkSizeWarningLimit: 900 },
});
