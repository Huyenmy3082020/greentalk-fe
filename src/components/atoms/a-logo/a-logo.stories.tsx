import { ALogo } from "./a-logo";

import type { Meta, StoryObj } from "@storybook/react-vite";

import LogoCompany from "@/assets/images/logo-seiko.png";

const meta: Meta<typeof ALogo> = {
  title: "Atoms/ALogo",
  component: ALogo,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
};

export default meta;

type Story = StoryObj<typeof ALogo>;

export const Default: Story = {
  render: (args) => <ALogo {...args} />,
  args: {
    size: "md",
  },
};

export const Small: Story = {
  render: (args) => <ALogo {...args} />,
  args: {
    size: "sm",
  },
};

export const Large: Story = {
  render: (args) => <ALogo {...args} />,
  args: {
    size: "lg",
  },
};

export const Company: Story = {
  render: (args) => <ALogo {...args} />,
  args: {
    src: LogoCompany,
  },
};
