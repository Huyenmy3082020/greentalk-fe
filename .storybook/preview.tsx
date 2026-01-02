import { NuqsAdapter } from "nuqs/adapters/react";
import * as React from "react";

import i18n from "../src/lib/i18n";

import type { Preview } from "@storybook/react-vite";

import "../src/styles/index.css";

// Storybook: we keep UI in English for consistency (no multi-language preview).
void i18n.changeLanguage("en");

const preview: Preview = {
  decorators: [
    (Story) => (
      <NuqsAdapter>
        <Story />
      </NuqsAdapter>
    ),
  ],
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },

    a11y: {
      test: "todo",
    },
    backgrounds: {
      default: "light",
      values: [
        {
          name: "light",
          value: "#ffffff",
        },
        {
          name: "dark",
          value: "#0a0a0a",
        },
      ],
    },
    tags: ["autodocs"],
  },
};

export default preview;
