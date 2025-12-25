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
      options: ["default", "ghost"],
    },
    size: {
      control: "select",
      options: ["sm", "default", "lg"],
    },
    disabled: {
      control: "boolean",
    },
  },
  args: {
    placeholder: "Enter your message...",
    variant: "default",
    size: "default",
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Ghost: Story = {
  args: {
    variant: "ghost",
  },
};

export const Small: Story = {
  args: {
    size: "sm",
    placeholder: "Small textarea",
  },
};

export const Large: Story = {
  args: {
    size: "lg",
    placeholder: "Large textarea",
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
        <label className="text-sm font-medium mb-2 block">Small</label>
        <ATextarea size="sm" placeholder="Small textarea" />
      </div>
      <div>
        <label className="text-sm font-medium mb-2 block">Default</label>
        <ATextarea size="default" placeholder="Default textarea" />
      </div>
      <div>
        <label className="text-sm font-medium mb-2 block">Large</label>
        <ATextarea size="lg" placeholder="Large textarea" />
      </div>
    </div>
  ),
};

export const AllVariants: Story = {
  render: () => (
    <div className="flex flex-col gap-4 w-full max-w-md">
      <div>
        <label className="text-sm font-medium mb-2 block">Default</label>
        <ATextarea variant="default" placeholder="Default variant" />
      </div>
      <div>
        <label className="text-sm font-medium mb-2 block">Ghost</label>
        <ATextarea variant="ghost" placeholder="Ghost variant" />
      </div>
    </div>
  ),
};

export const States: Story = {
  render: () => (
    <div className="flex flex-col gap-4 w-full max-w-md">
      <div>
        <label className="text-sm font-medium mb-2 block">Normal</label>
        <ATextarea placeholder="Normal state" />
      </div>
      <div>
        <label className="text-sm font-medium mb-2 block">Disabled</label>
        <ATextarea disabled placeholder="Disabled state" />
      </div>
      <div>
        <label className="text-sm font-medium mb-2 block">Error</label>
        <ATextarea aria-invalid placeholder="Error state" />
      </div>
    </div>
  ),
};
