# Tech Stack

1. React v19 + Vite + TypeScript
2. React Router v7
3. Shadcn/ui
4. React Query
5. Axios
6. Zod
7. React Hook Form (or Tanstack Form)
8. Tanstack Table
9. I18n
10. HighChart
11. Storybook
12. Husky + lint-staged
13. Zustand

## 1. React + Vite + TypeScript

Install the project with pnpm:

```bash
pnpm create vite@latest
```

## 2. React Router v7

```bash
pnpm add react-router
```

## 3. Shadcn/ui

Link: https://ui.shadcn.com/docs/installation/vite

Install `vite-tsconfig-paths` instead of manual aliasing:

```bash
pnpm add vite-tsconfig-paths
```

```js
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tsconfigPaths from "vite-tsconfig-paths";

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react({
      babel: {
        plugins: [["babel-plugin-react-compiler"]],
      },
    }),
    tailwindcss(),
    tsconfigPaths(),
  ],
  server: {
    port: 3000,
  },
  build: {
    sourcemap: true,
  },
});
```

## 4. React Query

```bash
pnpm add @tanstack/react-query
```

## 5. Axios

- Link: https://axios-http.com/docs/intro

```bash
pnpm add axios
```

## 6. Zod v4

- Link: https://zod.dev/

```bash
pnpm add zod
```

```js
// tsconfig.json
{
  // ...
  "compilerOptions": {
    // ...
    "strict": true
  }
}
```

## 7. React Hook Form

- Link: https://react-hook-form.com/get-started

```bash
pnpm add react-hook-form
```

## 8. Tanstack Table

```bash
pnpm add @tanstack/react-table
```

## 9. I18n

- Link: https://react.i18next.com/latest/using-with-hooks

```bash
pnpm add -D react-i18next i18next

pnpm add -D i18next-http-backend i18next-browser-languagedetector
```

```js
// src/i18n.ts
import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import Backend from "i18next-http-backend";
import LanguageDetector from "i18next-browser-languagedetector";

i18n
  .use(Backend)
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    debug: true,
    fallbackLng: "en",
    ns: ["common", "login"],
    defaultNS: "common",
  });

export default i18n;

// src/main.ts
import "./i18n.ts";
```

## 10. HighCharts

- Link: https://www.highcharts.com/docs/react/getting-started

```bash
pnpm add highcharts @highcharts/react
```

## 11 Storybook

## 12. Husky + lint-staged

```bash
pnpm add --save-dev husky
```

```bash
npx husky init
```

```js
// husky/pre-commit
#!/usr/bin/env sh
. "$(dirname -- "$0")/_/husky.sh"

npx lint-staged


// .lintstagedrc.json

{
  "*.{js,jsx,ts,tsx}": ["eslint --fix", "prettier --write"],
  "*.{css,md,json}": ["prettier --write"]
}
```

## 13. Zustand
