import { ASelect } from "./a-select";

import type { Meta, StoryObj } from "@storybook/react-vite";

const meta: Meta<typeof ASelect> = {
  title: "Atoms/ASelect",
  component: ASelect,
  parameters: {
    layout: "centered",
  },
  args: {},
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof ASelect>;

const options = [
  {
    value: "next.js",
    label: "Next.js",
  },
  {
    value: "sveltekit",
    label: "SvelteKit",
  },
  {
    value: "nuxt.js",
    label: "Nuxt.js",
  },
  {
    value: "remix",
    label: "Remix",
  },
  {
    value: "astro",
    label: "Astro",
  },
];

export const Default: Story = {
  args: {
    placeholder: "Chọn vai trò",
    options,
    size: "default",
  },
};

export const Small: Story = {
  args: {
    placeholder: "Chọn vai trò",
    options,
    size: "sm",
  },
};

export const Large: Story = {
  args: {
    placeholder: "Chọn vai trò",
    options,
    size: "lg",
  },
};
