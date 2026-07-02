import path from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    // Poll the filesystem so HMR reliably picks up edits in environments where
    // native fs change events don't propagate (e.g. sandboxed/virtual FS).
    watch: {
      usePolling: true,
      interval: 300,
    },
  },
});
