// For more info, see https://github.com/storybookjs/eslint-plugin-storybook#configuration-flat-config-format
import storybook from "eslint-plugin-storybook";

import { defineConfig, globalIgnores } from "eslint/config";
import js from "@eslint/js";
import globals from "globals";

import react from "eslint-plugin-react";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";

import importPlugin from "eslint-plugin-import";
import jsxA11y from "eslint-plugin-jsx-a11y";
import sonarjs from "eslint-plugin-sonarjs";

import tseslint from "typescript-eslint";
import prettier from "eslint-config-prettier";

export default defineConfig([
  globalIgnores(["dist/**", "build/**", "node_modules/**"]),

  {
    files: ["**/*.{ts,tsx}"],
    extends: [
      // Core
      js.configs.recommended,

      // TypeScript
      ...tseslint.configs.recommended,

      // React
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: globals.browser,
      parserOptions: {
        ecmaFeatures: {
          jsx: true,
        },
      },
    },
    plugins: {
      react,
      import: importPlugin,
      "jsx-a11y": jsxA11y,
      sonarjs,
    },
    settings: {
      react: {
        version: "19.0",
      },
    },
    rules: {
      /* =====================
       * React 19 / JSX
       * ===================== */
      "react/react-in-jsx-scope": "off",
      "react/jsx-uses-react": "off",
      "react/self-closing-comp": "error",
      "react/jsx-boolean-value": ["error", "never"],

      /* =====================
       * Hooks
       * ===================== */
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "warn",

      /* =====================
       * Vite HMR
       * ===================== */
      "react-refresh/only-export-components": ["warn", { allowConstantExport: true }],

      /* =====================
       * TypeScript best practices
       * ===================== */
      "@typescript-eslint/no-unused-vars": ["warn", { argsIgnorePattern: "^_" }],
      "@typescript-eslint/no-explicit-any": "warn",
      "@typescript-eslint/consistent-type-imports": ["error", { prefer: "type-imports" }],
      "@typescript-eslint/no-non-null-assertion": "warn",

      /* =====================
       * Import order (Atomic-friendly)
       * ===================== */
      "import/order": [
        "error",
        {
          groups: ["builtin", "external", "internal", "parent", "sibling", "index", "type"],
          pathGroupsExcludedImportTypes: ["type"],
          "newlines-between": "always",
          alphabetize: {
            order: "asc",
            caseInsensitive: true,
          },
        },
      ],
      "import/no-duplicates": "error",
      "import/no-unresolved": "off",

      /* =====================
       * General best practices
       * ===================== */
      "no-console": ["warn", { allow: ["warn", "error"] }],
      "no-debugger": "error",
      "no-duplicate-imports": "error",
      eqeqeq: ["error", "always"],
      "no-return-await": "error",

      /* =====================
       * SonarJS - Critical (Bug Detection & Security)
       * ===================== */
      "sonarjs/no-duplicate-string": ["error", { threshold: 10 }],
      "sonarjs/no-identical-functions": "error",
      "sonarjs/no-redundant-boolean": "error",
      "sonarjs/no-useless-catch": "error",
      "sonarjs/no-ignored-return": "error",
      "sonarjs/no-invariant-returns": "error",

      /* =====================
       * SonarJS - Code Quality & Maintainability
       * ===================== */
      "sonarjs/max-switch-cases": ["error", 10],
      "sonarjs/no-nested-template-literals": "warn",
      "sonarjs/prefer-immediate-return": "warn",
      "sonarjs/no-small-switch": "warn",
      "sonarjs/no-collapsible-if": "warn",
      "sonarjs/prefer-promise-shorthand": "warn",

      /* =====================
       * SonarJS - React Performance
       * ===================== */
      "sonarjs/no-unused-collection": "warn",
      "sonarjs/prefer-single-boolean-return": "warn",
      "sonarjs/no-gratuitous-expressions": "warn",
    },
  },

  // Prettier MUST be last
  prettier,
]);
