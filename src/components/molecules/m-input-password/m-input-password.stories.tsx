import { MInputPassword } from "./m-input-password";

import type { Meta, StoryObj } from "@storybook/react-vite";

const meta: Meta<typeof MInputPassword> = {
  title: "Molecules/MInputPassword",
  component: MInputPassword,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  args: {
    placeholder: "Enter your password",
  },
};

export default meta;

type Story = StoryObj<typeof MInputPassword>;

export const Default: Story = {
  render: (args) => <MInputPassword {...args} />,
};

export const WithLabel: Story = {
  render: (args) => <MInputPassword {...args} />,
  args: {
    placeholder: "Password",
  },
};
