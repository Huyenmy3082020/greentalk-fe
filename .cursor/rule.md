# Project Stack & Rules (React 19 + Vite 7 + Atomic Design)

You are an expert Frontend Engineer. Always adhere to the following stack and coding standards:

## 1. Tech Stack

- **Framework:** React 19 (Use new hooks like `use`, `useActionState` where applicable).
- **Build Tool:** Vite 7.
- **Language:** TypeScript 5.9 (Strict mode, favor Interfaces over Types).
- **Routing:** React Router v7.
- **State Management:** Zustand 5 (Modular store patterns).
- **Data Fetching:** TanStack Query v5 & Axios.
- **UI Library:** shadcn/ui (Radix UI) + Lucide Icons.
- **Styling:** Tailwind CSS 4 (Use `@theme` block, NO tailwind.config.js).
- **Forms:** React Hook Form + Zod.
- **i18n:** i18next.

## 2. Coding Guidelines

- **Components:** Functional components with Arrow Functions. Use `lucide-react` for icons.
- **Styling:** Use Tailwind 4 utility classes. Strictly follow shadcn/ui patterns.
- **Naming:** PascalCase for components, camelCase for functions/variables, kebab-case for files.
- **TypeScript:** Always use `import type`. No `any`. Use discriminated unions for complex states.

## 3. Figma MCP Integration

- **Responsive Mapping:** Do NOT use fixed pixel widths from Figma. Map "Fill container" to `w-full` and "Hug contents" to `w-fit`.
- **Spacing:** Map Figma variables/tokens to Tailwind 4 design tokens (rem).
- **Precision:** Ensure pixel-perfect implementation for spacing (padding, gap) using Tailwind's scale.

## 4. Specific Instructions

- Follow the latest React Router v7 conventions (File-based routing/new layouts).
- For forms, always integrate Zod schema with React Hook Form's `useForm` resolver.

## 5. Read Docs

- Read the rules in the Docs folder if available.

## 6. Implementation Rules (CRITICAL)

- **ONLY implement exactly what is requested** - No extra utilities unless asked.
- **Minimal approach** - When in doubt, do less. Implement the most direct solution.
- **NO documentation files** - Do not create README.md or others unless requested.

## 7. i18n Rules (Auto Multi-language Implementation)

- **Priority:** Always use `i18next` for all text strings.
- **Automatic Translation (CRITICAL):** When adding a new text string or key, you MUST automatically implement the translations for ALL supported languages in the project (`ja`, `en`, `vi`).
- **Sync Locales:** Ensure that if a key is added to one locale file, it is also added to all other locale files to maintain consistency. Do not leave keys missing in any language.
- **Key Naming:** Use descriptive keys in `camelCase` (e.g., `login.button.submit`).
- **Translation Quality:** - **Japanese (ja):** Use polite form (Desu/Masu) unless otherwise specified.
- **Vietnamese (vi):** Use professional/standard office terminology.
- **English (en):** Use natural, modern UI phrasing.

## 8. Directory Structure & Atomic Design

- **Pattern:** Strictly follow **Atomic Design** for `src/components/`:
  - `ui/`: shadcn/ui primitives (Check here first!).
  - `atoms/`: Smallest units, non-shadcn.
  - `molecules/`: Groups of atoms (Search bars, form fields).
  - `organisms/`: Complex UI blocks (Headers, Forms, Tables).
- **Context Awareness:** Analyze existing directory structure and reuse hooks/utils before creating new ones.
- **State Logic:** Logic should be at `organisms` or `pages` level. Keep atoms/molecules pure.

## 9. Component Splitting & Anti-Monolithic (CRITICAL)

- **Strict Separation:** Page files MUST ONLY act as containers. Do NOT implement complex UI/logic in Pages.
- **Max Lines Limit:** If a file exceeds **150-200 lines**, you MUST refactor it into smaller Atomic components (Organisms/Molecules).
- **Autonomous Splitting:** You are authorized to create sub-components in appropriate Atomic directories immediately to keep files clean.

## 10. UI Library & Atomic Integration (Shadcn + Atoms)

- **Discovery Logic:** 1. ALWAYS check `src/components/ui` first. 2. NEVER duplicate shadcn components into `atoms`.
- **Extending Shadcn:** Prefer wrapping shadcn components or using Tailwind 4 classes instead of modifying base files in `ui/`.
- **Theme Mapping:** Map Figma colors/spacing to the `@theme` variables in your global CSS file.

## 11. Typography System (CRITICAL - MUST USE)

- **ALWAYS use Typography components** from `@/components/atoms/a-typography` for ALL text content.
- **NEVER hardcode** text styles with Tailwind classes like `text-base font-medium leading-6` etc.
- **Component Mapping (Based on Figma Design System):**
  - **OverSize** (96px) - Extra large emphasis headings
  - **H1** (64px) - Primary page titles
  - **H2** (34px) - Section headings
  - **H3** (30px) - Subsection headings
  - **H4** (28px) - Minor section headings
  - **H5** (24px) - Small headings
  - **H6** (20px) - Smallest headings / Card titles
  - **Subtitle1** (16px, medium) - Important body text, labels
  - **Subtitle2** (14px, medium) - Secondary labels
  - **Content1** (16px, regular, line-height: 20px) - Compact content
  - **Body1** (16px, regular, line-height: 24px) - Main body text
  - **Body2** (14px, regular) - Secondary body text, table labels
  - **ButtonText** (14px, medium, high tracking) - Button labels
  - **Caption** (12px) - Small labels, hints, form labels
  - **Overline** (10px) - Category labels, tiny text
- **Usage Example:**

  ```tsx
  import { H6, Subtitle1, Body2 } from "@/components/atoms/a-typography";

  <H6 className="text-slate-900">Title</H6>
  <Subtitle1 className="text-secondary-foreground">Description</Subtitle1>
  <Body2 className="text-slate-900">Label</Body2>
  ```

- **Color Classes:** Only add color classes (e.g., `text-slate-900`, `text-secondary-foreground`) to typography components.
- **Override Classes:** Use `className` prop sparingly, only for colors or layout adjustments (NOT font/size overrides).
