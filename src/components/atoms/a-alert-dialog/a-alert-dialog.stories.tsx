import { AButton } from "../a-button/a-button";

import { AAlertDialog } from "./a-alert-dialog";

import type { Meta, StoryObj } from "@storybook/react-vite";

const meta: Meta<typeof AAlertDialog> = {
  title: "Atoms/AAlertDialog",
  component: AAlertDialog,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  args: {},
} satisfies Meta<typeof AAlertDialog>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Delete: Story = {
  args: {
    children: <AButton variant="outline">Delete</AButton>,
    title: "Are you absolutely sure?",
    description:
      "This action cannot be undone. This will permanently delete your account and remove your data from our servers.",
    variant: "destructive",
    actionText: "Delete",
    cancelText: "Cancel",
  },
};
