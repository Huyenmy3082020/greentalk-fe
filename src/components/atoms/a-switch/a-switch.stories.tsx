import { ASwitch } from "./a-switch";

import type { Meta, StoryObj } from "@storybook/react-vite";

const meta: Meta<typeof ASwitch> = {
  title: "Atoms/ASwitch",
  component: ASwitch,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  argTypes: {
    size: {
      control: "select",
      options: ["sm", "default", "lg"],
    },
    checked: {
      control: "boolean",
    },
    disabled: {
      control: "boolean",
    },
  },
  args: {
    size: "md",
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => {
    return <ASwitch {...args} />;
  },
};

export const Checked: Story = {
  render: (args) => {
    return <ASwitch {...args} />;
  },
};

export const Small: Story = {
  render: (args) => {
    return <ASwitch {...args} size="sm" />;
  },
};

export const Large: Story = {
  render: (args) => {
    return <ASwitch {...args} size="lg" />;
  },
};

export const Disabled: Story = {
  args: {
    disabled: true,
  },
};

export const DisabledChecked: Story = {
  args: {
    disabled: true,
    checked: true,
  },
};
