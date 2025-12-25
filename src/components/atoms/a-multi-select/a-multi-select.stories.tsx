import { AMultiSelect } from "./a-multi-select";

import type { Meta, StoryObj } from "@storybook/react-vite";

const meta: Meta<typeof AMultiSelect> = {
  title: "Atoms/AMultiSelect",
  component: AMultiSelect,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
};

export default meta;

type Story = StoryObj<typeof AMultiSelect>;

const options = [
  { label: "Next.js", value: "next" },
  { label: "Remix", value: "remix" },
  { label: "SvelteKit", value: "sveltekit" },
  { label: "Nuxt.js", value: "nuxt" },
];

export const Default: Story = {
  render: (args) => <AMultiSelect {...args} />,
  args: {
    options,
    selected: [],
    onChange: () => {},
    placeholder: "Select frameworks",
  },
};

export const WithSelectedValues: Story = {
  render: (args) => <AMultiSelect {...args} />,
  args: {
    options,
    selected: ["next", "remix"],
    onChange: () => {},
    placeholder: "Select frameworks",
  },
};
