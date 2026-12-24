// ESLint flat config (ESLint 9+): TypeScript + React hooks rules for src/.
// .astro files are covered by `pnpm typecheck` (astro check).
import { defineConfig } from "eslint/config";
import js from "@eslint/js";
import tseslint from "typescript-eslint";
import reactHooks from "eslint-plugin-react-hooks";
import globals from "globals";

export default defineConfig(
  { ignores: ["dist/", ".astro/", "node_modules/", "local/", "**/*.astro"] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      globals: { ...globals.browser, ...globals.node },
    },
    plugins: { "react-hooks": reactHooks },
    rules: {
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "warn",
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_", ignoreRestSiblings: true },
      ],
      // the UI library deliberately accepts loosely typed records in its generic hooks
      "@typescript-eslint/no-explicit-any": "off",
    },
  },
  // the 3D desk's plain-JS modules run in the page (src/pages/desk.astro)
  // (written compactly, with `a && b()` and `c ? d() : e()` as statements)
  {
    files: ["src/components/desk/**/*.js"],
    languageOptions: { globals: globals.browser },
    rules: { "@typescript-eslint/no-unused-expressions": ["error", { allowShortCircuit: true, allowTernary: true }] },
  },
  // the service worker runs in its own scope (self, caches, clients), not in a page
  { files: ["public/sw.js"], languageOptions: { globals: globals.serviceworker } },
  // Cloudflare Workers (workers/): the same worker scope, with fetch, Response and console
  { files: ["workers/**/*.js"], languageOptions: { globals: globals.serviceworker } },
  // build scripts run in Node, and hand some of their code to the browser they drive
  { files: ["scripts/**/*.mjs"], languageOptions: { globals: { ...globals.node, ...globals.browser } } },
);
