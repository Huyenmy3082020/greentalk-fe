import { ARadioGroup } from "./a-radio-group";

import type { ARadioItem } from "./a-radio-group.types";
import type { Meta, StoryObj } from "@storybook/react-vite";

const meta: Meta<typeof ARadioGroup> = {
  title: "Atoms/ARadioGroup",
  component: ARadioGroup,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  argTypes: {
    variant: {
      control: "select",
      options: ["default", "horizontal", "vertical"],
    },
    disabled: {
      control: "boolean",
    },
  },
  args: {
    variant: "default",
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

const items: ARadioItem[] = [
  {
    id: "option1",
    label: "Option 1",
    value: "option1",
  },
  {
    id: "option2",
    label: "Option 2",
    value: "option2",
  },
  {
    id: "option3",
    label: "Option 3",
    value: "option3",
  },
];

export const Default: Story = {
  render: (args) => {
    return <ARadioGroup {...args} items={items} />;
  },
};

export const Horizontal: Story = {
  render: (args) => {
    return <ARadioGroup {...args} items={items} variant="horizontal" />;
  },
};

export const Vertical: Story = {
  render: (args) => {
    return <ARadioGroup {...args} items={items} variant="vertical" />;
  },
};

export const Small: Story = {
  render: (args) => {
    return <ARadioGroup {...args} items={items} variant="horizontal" size="sm" />;
  },
};

export const Large: Story = {
  render: (args) => {
    return <ARadioGroup {...args} items={items} variant="horizontal" size="lg" />;
  },
};

export const Disabled: Story = {
  render: (args) => {
    return <ARadioGroup {...args} items={items} variant="horizontal" disabled />;
  },
};
