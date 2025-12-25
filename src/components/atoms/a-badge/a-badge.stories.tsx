import { CheckIcon } from "lucide-react";

import { ABadge } from "./a-badge";

import type { Meta, StoryObj } from "@storybook/react-vite";

const meta: Meta<typeof ABadge> = {
  title: "Atoms/ABadge",
  component: ABadge,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  argTypes: {
    variant: {
      control: "select",
      options: ["default", "secondary", "destructive", "outline", "success", "warning", "info"],
    },
    size: {
      control: "select",
      options: ["sm", "default", "lg"],
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    children: "Badge",
    variant: "default",
  },
};

export const Secondary: Story = {
  args: {
    children: "Badge",
    variant: "secondary",
  },
};

export const Destructive: Story = {
  args: {
    children: "Badge",
    variant: "destructive",
  },
};

export const Outline: Story = {
  args: {
    children: "Badge",
    variant: "outline",
  },
};

export const Success: Story = {
  args: {
    children: "Badge",
    variant: "success",
  },
};

export const Warning: Story = {
  args: {
    children: "Badge",
    variant: "warning",
  },
};

export const Info: Story = {
  args: {
    children: "Badge",
    variant: "info",
  },
};

export const Small: Story = {
  args: {
    children: "Badge",
    size: "sm",
  },
};

export const Large: Story = {
  args: {
    children: "Badge",
    size: "lg",
  },
};

export const WithIcon: Story = {
  args: {
    children: (
      <>
        <CheckIcon />
        Badge with icon
      </>
    ),
    variant: "success",
  },
};

export const AllVariants: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-4">
      <ABadge variant="default">Default</ABadge>
      <ABadge variant="secondary">Secondary</ABadge>
      <ABadge variant="destructive">Destructive</ABadge>
      <ABadge variant="outline">Outline</ABadge>
      <ABadge variant="success">Success</ABadge>
      <ABadge variant="warning">Warning</ABadge>
      <ABadge variant="info">Info</ABadge>
    </div>
  ),
};

export const AllSizes: Story = {
  render: () => (
    <div className="flex items-center gap-4">
      <ABadge size="sm">Small</ABadge>
      <ABadge size="default">Default</ABadge>
      <ABadge size="lg">Large</ABadge>
    </div>
  ),
};

export const WithIcons: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-4">
      <ABadge variant="success">
        <CheckIcon />
        Success
      </ABadge>
      <ABadge variant="warning">
        <CheckIcon />
        Warning
      </ABadge>
      <ABadge variant="info">
        <CheckIcon />
        Info
      </ABadge>
    </div>
  ),
};
