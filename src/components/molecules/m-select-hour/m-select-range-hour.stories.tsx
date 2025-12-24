import { MSelectRangeHour } from "./m-select-range-hour";

import type { Meta, StoryObj } from "@storybook/react-vite";

const meta: Meta<typeof MSelectRangeHour> = {
  title: "Molecules/MSelectRangeHour",
  component: MSelectRangeHour,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  args: {},
};

export default meta;

type Story = StoryObj<typeof MSelectRangeHour>;

export const Default: Story = {
  render: (args) => <MSelectRangeHour {...args} />,
};
