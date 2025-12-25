import { Bold } from "lucide-react";

import { AToggle } from "./a-toggle";

import type { Meta, StoryObj } from "@storybook/react-vite";

const meta: Meta<typeof AToggle> = {
  title: "Atoms/AToggle",
  component: AToggle,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  argTypes: {
    variant: {
      control: "select",
      options: ["default", "outline", "solid", "ghost"],
    },
    size: {
      control: "select",
      options: ["sm", "default", "lg"],
    },
    pressed: {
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
    return <AToggle {...args} />;
  },
  args: {
    children: "Toggle",
  },
};

export const Pressed: Story = {
  render: (args) => {
    return <AToggle {...args} pressed={true} />;
  },
  args: {
    children: "Toggle",
  },
};

export const Outline: Story = {
  render: (args) => {
    return <AToggle {...args} variant="outline" />;
  },
  args: {
    children: "Toggle",
  },
};

export const Solid: Story = {
  render: (args) => {
    return <AToggle {...args} variant="solid" />;
  },
  args: {
    children: "Toggle",
  },
};

export const Ghost: Story = {
  render: (args) => {
    return <AToggle {...args} variant="ghost" />;
  },
  args: {
    children: "Toggle",
  },
};

export const Small: Story = {
  render: (args) => {
    return <AToggle {...args} size="sm" />;
  },
  args: {
    children: "Toggle",
  },
};

export const Large: Story = {
  render: (args) => {
    return <AToggle {...args} size="lg" />;
  },
  args: {
    children: "Toggle",
  },
};

export const WithIcon: Story = {
  render: (args) => {
    return (
      <AToggle {...args}>
        <Bold />
        Bold
      </AToggle>
    );
  },
};

export const Disabled: Story = {
  args: {
    disabled: true,
    children: "Toggle",
  },
};
