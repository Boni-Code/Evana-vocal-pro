import path from "path";
import { fileURLToPath } from "url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * ============================================================================
 * Evana vocal pro — VITE BUILD & DEBUG CONFIGURATION
 * ============================================================================
 * Optimized for:
 *   - Maximum source-map fidelity (every error traces to your exact line)
 *   - Production tree-shaking & minification
 *   - React 19 fast-refresh in development
 * ============================================================================
 */
// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), viteSingleFile()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },

  // ─── Build output (production) ─────────────────────────────────────
  build: {
    sourcemap: mode === "production" ? "hidden" : true,
    target: "esnext",
    minify: "esbuild",
    cssMinify: true,
    reportCompressedSize: true,
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      onwarn(warning, warn) {
        // Surface every warning loudly so silent bugs cannot ship.
        if (warning.code === "MODULE_LEVEL_DIRECTIVE") return;
        warn(warning);
      },
    },
  },

  // ─── Development server ─────────────────────────────────────────────
  server: {
    sourcemapIgnoreList: false,
    hmr: { overlay: true },
  },

  // ─── ESBuild (TypeScript transform) ─────────────────────────────────
  esbuild: {
    sourcemap: true,
    keepNames: true, // preserves function names in stack traces
    legalComments: "none",
  },
}));
