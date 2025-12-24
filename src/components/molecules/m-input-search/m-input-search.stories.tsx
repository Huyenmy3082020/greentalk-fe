import { MInputSearch } from "./m-input-search";

import type { Meta, StoryObj } from "@storybook/react-vite";

const meta: Meta<typeof MInputSearch> = {
  title: "Molecules/MInputSearch",
  component: MInputSearch,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  args: {
    placeholder: "Search...",
  },
};

export default meta;

type Story = StoryObj<typeof MInputSearch>;

export const Default: Story = {
  render: (args) => <MInputSearch {...args} />,
};

export const WithPresetValue: Story = {
  render: (args) => <MInputSearch {...args} />,
  args: {
    value: "Initial keyword",
  },
};
