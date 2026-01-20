import { useState } from "react";

import { AButton } from "../a-button/a-button";

import { ADialog } from "./a-dialog";

import type { Meta, StoryObj } from "@storybook/react-vite";

const meta: Meta<typeof ADialog> = {
  title: "Atoms/ADialog",
  component: ADialog,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  argTypes: {
    title: { control: "text" },
    open: { control: "boolean" },
    showCloseButton: { control: "boolean" },
    hideFooter: { control: "boolean" },
    isLoading: { control: "boolean" },
    cancelText: { control: "text" },
    confirmText: { control: "text" },
    onCancel: { action: "cancelled" },
    onConfirm: { action: "confirmed" },
  },
  args: {
    title: "Dialog Title",
    children: <div className="p-4 text-center">Dialog Body Content</div>,
    open: false,
  },
} satisfies Meta<typeof ADialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => <InteractiveDialog {...args} />,
};

export const WithForm: Story = {
  render: (args) => <InteractiveDialog {...args} />,
  args: {
    title: "Edit Profile",
    confirmText: "Save Changes",
    children: (
      <div className="grid gap-4 py-4 min-w-[300px]">
        <div className="grid grid-cols-4 items-center gap-4">
          <label className="text-right text-sm font-medium">Name</label>
          <input
            className="col-span-3 h-9 rounded-md border px-3 text-sm"
            defaultValue="Pedro Duarte"
          />
        </div>
        <div className="grid grid-cols-4 items-center gap-4">
          <label className="text-right text-sm font-medium">Username</label>
          <input
            className="col-span-3 h-9 rounded-md border px-3 text-sm"
            defaultValue="@peduarte"
          />
        </div>
      </div>
    ),
  },
};

export const CustomFooter: Story = {
  render: (args) => <InteractiveDialog {...args} />,
  args: {
    title: "Terms and Conditions",
    children: (
      <div className="max-w-[400px]">
        <p className="text-sm leading-relaxed text-gray-600">
          By clicking continue, you agree to our Terms of Service and Privacy Policy.
        </p>
      </div>
    ),
    footer: (
      <div className="flex w-full items-center justify-between mt-4">
        <AButton variant="ghost" size="sm" className="text-gray-500">
          Read Terms
        </AButton>
        <AButton size="sm">I Agree</AButton>
      </div>
    ),
  },
};

const InteractiveDialog = (args: Story["args"]) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="h-[200px] flex items-center justify-center">
      <AButton onClick={() => setIsOpen(true)}>Open Interactive Dialog</AButton>
      <ADialog {...args} open={isOpen} onOpenChange={setIsOpen} onCancel={() => setIsOpen(false)} />
    </div>
  );
};

export const Interactive: Story = {
  render: (args) => <InteractiveDialog {...args} />,
  args: {
    open: false,
    title: "Interactive Dialog",
    children: "Click outside or buttons to close.",
  },
};
