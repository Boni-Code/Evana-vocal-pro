/**
 * ============================================================================
 * Evana vocal pro — ENTERPRISE-GRADE ESLINT CONFIGURATION
 * ============================================================================
 * Flat config (ESLint v9+) tuned for React 19 + TypeScript + Vite.
 *
 * Layered protection:
 *   1. JavaScript recommended rules
 *   2. TypeScript strict + stylistic rules
 *   3. React Hooks correctness
 *   4. React Refresh (HMR safety)
 *   5. Prettier integration (formatting as lint errors)
 * ============================================================================
 */

import js from "@eslint/js";
import tseslint from "typescript-eslint";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import prettierPlugin from "eslint-plugin-prettier";
import prettierConfig from "eslint-config-prettier";
import globals from "globals";

export default tseslint.config(
  // ─── Global Ignores ──────────────────────────────────────────────────
  {
    ignores: [
      "dist/**",
      "build/**",
      "node_modules/**",
      "coverage/**",
      "*.config.js",
      "*.config.ts",
      "scripts/**",
      "public/**",
      ".husky/**",
    ],
  },

  // ─── Base JS + TypeScript rules ──────────────────────────────────────
  js.configs.recommended,
  ...tseslint.configs.recommendedTypeChecked,
  ...tseslint.configs.stylisticTypeChecked,

  // ─── React 19 + TypeScript Project Configuration ─────────────────────
  {
    files: ["src/**/*.{ts,tsx}"],
    languageOptions: {
      ecmaVersion: 2024,
      sourceType: "module",
      globals: {
        ...globals.browser,
        ...globals.es2024,
      },
      parserOptions: {
        project: ["./tsconfig.json"],
        tsconfigRootDir: import.meta.dirname,
        ecmaFeatures: { jsx: true },
      },
    },
    plugins: {
      "react-hooks": reactHooks,
      "react-refresh": reactRefresh,
      prettier: prettierPlugin,
    },
    rules: {
      // ─── Formatting (Prettier as lint errors) ──────────────────────
      "prettier/prettier": "error",

      // ─── React Hooks (Critical correctness) ────────────────────────
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "warn",

      // ─── React Refresh (HMR safety) ────────────────────────────────
      "react-refresh/only-export-components": [
        "warn",
        { allowConstantExport: true },
      ],

      // ─── TypeScript Strict Safety ──────────────────────────────────
      "@typescript-eslint/no-unused-vars": [
        "error",
        {
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_",
          caughtErrorsIgnorePattern: "^_",
          destructuredArrayIgnorePattern: "^_",
        },
      ],
      "@typescript-eslint/no-explicit-any": "warn",
      "@typescript-eslint/no-floating-promises": "error",
      "@typescript-eslint/no-misused-promises": "error",
      "@typescript-eslint/await-thenable": "error",
      "@typescript-eslint/no-unnecessary-type-assertion": "warn",
      "@typescript-eslint/prefer-nullish-coalescing": "warn",
      "@typescript-eslint/prefer-optional-chain": "warn",
      "@typescript-eslint/consistent-type-imports": [
        "warn",
        { prefer: "type-imports", fixStyle: "inline-type-imports" },
      ],
      "@typescript-eslint/no-non-null-assertion": "warn",

      // ─── General JavaScript Quality ────────────────────────────────
      "no-console": ["warn", { allow: ["warn", "error", "info"] }],
      "no-debugger": "error",
      "no-alert": "warn",
      "no-var": "error",
      "prefer-const": "error",
      "prefer-template": "warn",
      eqeqeq: ["error", "always", { null: "ignore" }],
      "no-implicit-coercion": "warn",
      "no-param-reassign": ["error", { props: false }],
      "no-throw-literal": "error",
      "no-return-await": "error",

      // ─── Code Smell Prevention ─────────────────────────────────────
      "no-duplicate-imports": "error",
      "no-self-compare": "error",
      "no-template-curly-in-string": "warn",
      "no-unreachable-loop": "error",
      "no-unused-private-class-members": "error",
      "require-atomic-updates": "warn",
    },
  },

  // ─── Disable formatting rules that conflict with Prettier ────────────
  prettierConfig,
);
