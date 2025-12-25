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
    variant: {
      control: "select",
      options: ["default", "success", "warning", "destructive"],
    },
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
    variant: "default",
    size: "default",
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

export const Success: Story = {
  render: (args) => {
    return <ASwitch {...args} variant="success" />;
  },
};

export const Warning: Story = {
  render: (args) => {
    return <ASwitch {...args} variant="warning" />;
  },
};

export const Destructive: Story = {
  render: (args) => {
    return <ASwitch {...args} variant="destructive" />;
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
