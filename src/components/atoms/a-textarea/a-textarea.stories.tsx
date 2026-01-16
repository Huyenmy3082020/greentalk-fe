import { ATextarea } from "./a-textarea";

import type { Meta, StoryObj } from "@storybook/react-vite";

const meta: Meta<typeof ATextarea> = {
  title: "Atoms/ATextarea",
  component: ATextarea,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  argTypes: {
    variant: {
      control: "select",
      options: ["sm", "md", "lg", "xl"],
    },
    disabled: {
      control: "boolean",
    },
  },
  args: {
    placeholder: "Enter your message...",
    label: "Message",
    variant: "xl",
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Small: Story = {
  args: {
    variant: "sm",
    placeholder: "Small textarea",
  },
};

export const Medium: Story = {
  args: {
    variant: "md",
    placeholder: "Medium textarea",
  },
};

export const Large: Story = {
  args: {
    variant: "lg",
    placeholder: "Large textarea",
  },
};

export const Required: Story = {
  args: {
    required: true,
    placeholder: "Required textarea",
  },
};

export const WithValue: Story = {
  args: {
    value: "This is a textarea with some content. You can type multiple lines here.",
    readOnly: true,
  },
};

export const Disabled: Story = {
  args: {
    disabled: true,
    placeholder: "Disabled textarea",
  },
};

export const Error: Story = {
  args: {
    "aria-invalid": true,
    placeholder: "Textarea with error",
  },
};

export const AllSizes: Story = {
  render: () => (
    <div className="flex flex-col gap-4 w-full max-w-md">
      <div>
        <ATextarea label="Small" variant="sm" placeholder="Small textarea" />
      </div>
      <div>
        <ATextarea label="Medium" variant="md" placeholder="Medium textarea" />
      </div>
      <div>
        <ATextarea label="Large" variant="lg" placeholder="Large textarea" />
      </div>
      <div>
        <ATextarea label="Extra large" variant="xl" placeholder="Extra large textarea" />
      </div>
    </div>
  ),
};

export const States: Story = {
  render: () => (
    <div className="flex flex-col gap-4 w-full max-w-md">
      <div>
        <ATextarea label="Normal" placeholder="Normal state" />
      </div>
      <div>
        <ATextarea label="Disabled" disabled placeholder="Disabled state" />
      </div>
      <div>
        <ATextarea label="Error" aria-invalid placeholder="Error state" />
      </div>
    </div>
  ),
};
