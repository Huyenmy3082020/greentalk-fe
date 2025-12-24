import { CircleFadingArrowUpIcon, PlusCircle } from "lucide-react";
import { fn } from "storybook/test";

import { AButton } from "./a-button";

import type { Meta, StoryObj } from "@storybook/react-vite";

const meta: Meta<typeof AButton> = {
  title: "Atoms/AButton",
  component: AButton,
  parameters: {
    layout: "centered",
    a11y: {
      element: "#storybook-root",
      config: {
        rules: [
          {
            context: "button-name",
            enabled: false,
          },
        ],
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {},
  args: { onClick: fn() },
} satisfies Meta<typeof AButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  render: (args) => <AButton {...args} />,
  args: {
    children: "Button",
  },
};

export const Secondary: Story = {
  render: (args) => <AButton {...args} />,
  args: {
    variant: "secondary",
    children: "Button",
  },
};

export const Ghost: Story = {
  render: (args) => <AButton {...args} />,
  args: {
    variant: "ghost",
    children: "Button",
  },
};

export const Destructive: Story = {
  render: (args) => <AButton {...args} />,
  args: {
    variant: "destructive",
    children: "Button",
  },
};

export const Link: Story = {
  render: (args) => <AButton {...args} />,
  args: {
    variant: "link",
    children: "Button",
  },
};

export const Icon: Story = {
  render: (args) => <AButton {...args} />,
  args: {
    variant: "outline",
    size: "icon",
    children: <CircleFadingArrowUpIcon />,
  },
};

export const WithIcon: Story = {
  render: (args) => <AButton {...args} />,
  args: {
    variant: "outline",
    children: [<CircleFadingArrowUpIcon />, "New Branch"],
  },
};

export const WithLeftIcon: Story = {
  render: (args) => <AButton {...args} />,
  args: {
    variant: "outline",
    iconLeft: <PlusCircle />,
    children: "New Branch",
  },
};

export const WithRightIcon: Story = {
  render: (args) => <AButton {...args} />,
  args: {
    variant: "outline",
    iconRight: <PlusCircle />,
    children: "New Branch",
  },
};

export const Loading: Story = {
  render: (args) => <AButton {...args} />,
  args: {
    loading: true,
    children: "Button",
  },
};

export const LoadingText: Story = {
  render: (args) => <AButton {...args} />,
  args: {
    loading: true,
    loadingText: "Loading...",
    children: "Button",
  },
};

export const Large: Story = {
  render: (args) => <AButton {...args} />,
  args: {
    size: "lg",
    children: "Button",
  },
};

export const Small: Story = {
  render: (args) => <AButton {...args} />,
  args: {
    size: "sm",
    children: "Button",
  },
};
