import { MSelectHour } from "./m-select-hour";

import type { MSelectHourProps } from "./m-select-hour.types";
import type { Meta, StoryObj } from "@storybook/react-vite";

const meta: Meta<typeof MSelectHour> = {
  title: "Molecules/MSelectHour",
  component: MSelectHour,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  args: {
    label: "Select time",
  },
};

export default meta;

type Story = StoryObj<typeof MSelectHour>;

export const Default24h: Story = {
  render: (args: MSelectHourProps<object>) => <MSelectHour {...args} />,
  args: {
    formatHour: 24,
    stepMinute: 30,
  },
};

export const Format12h: Story = {
  render: (args: MSelectHourProps<object>) => <MSelectHour {...args} />,
  args: {
    formatHour: 12,
    stepMinute: 15,
  },
};
