import { InfoIcon } from "lucide-react";

import { ATooltip } from "./a-tooltip";

import type { Meta, StoryObj } from "@storybook/react-vite";

const meta: Meta<typeof ATooltip> = {
  title: "Atoms/ATooltip",
  component: ATooltip,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  argTypes: {
    content: {
      control: "text",
      description: "Tooltip content – string or ReactNode",
    },
    side: {
      control: "select",
      options: ["top", "right", "bottom", "left"],
    },
    align: {
      control: "select",
      options: ["start", "center", "end"],
    },
    sideOffset: {
      control: "number",
    },
    showArrow: {
      control: "boolean",
    },
    disabled: {
      control: "boolean",
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    content: "This is a tooltip",
    children: <span className="cursor-pointer underline">Hover me</span>,
  },
};

export const SideTop: Story = {
  args: {
    content: "Tooltip on top",
    side: "top",
    children: <span className="cursor-pointer underline">Top</span>,
  },
};

export const SideRight: Story = {
  args: {
    content: "Tooltip on right",
    side: "right",
    children: <span className="cursor-pointer underline">Right</span>,
  },
};

export const SideBottom: Story = {
  args: {
    content: "Tooltip on bottom",
    side: "bottom",
    children: <span className="cursor-pointer underline">Bottom</span>,
  },
};

export const SideLeft: Story = {
  args: {
    content: "Tooltip on left",
    side: "left",
    children: <span className="cursor-pointer underline">Left</span>,
  },
};

export const WithoutArrow: Story = {
  args: {
    content: "No arrow tooltip",
    showArrow: false,
    children: <span className="cursor-pointer underline">No arrow</span>,
  },
};

export const Disabled: Story = {
  args: {
    content: "You won't see this",
    disabled: true,
    children: <span className="cursor-pointer underline">Disabled tooltip</span>,
  },
};

export const WithIcon: Story = {
  args: {
    content: "More information here",
    children: <InfoIcon className="size-4 cursor-pointer text-slate-500" />,
  },
};

export const RichContent: Story = {
  args: {
    content: (
      <div className="space-y-1">
        <p className="font-semibold">Title</p>
        <p className="text-xs opacity-80">Description with more detail about this element.</p>
      </div>
    ),
    children: <span className="cursor-pointer underline">Rich tooltip</span>,
  },
};

export const CustomOffset: Story = {
  args: {
    content: "Offset 12px",
    sideOffset: 12,
    children: <span className="cursor-pointer underline">Custom offset</span>,
  },
};

export const AllSides: Story = {
  render: () => (
    <div className="flex items-center gap-8 p-16">
      <ATooltip content="Top" side="top">
        <span className="cursor-pointer underline">Top</span>
      </ATooltip>
      <ATooltip content="Right" side="right">
        <span className="cursor-pointer underline">Right</span>
      </ATooltip>
      <ATooltip content="Bottom" side="bottom">
        <span className="cursor-pointer underline">Bottom</span>
      </ATooltip>
      <ATooltip content="Left" side="left">
        <span className="cursor-pointer underline">Left</span>
      </ATooltip>
    </div>
  ),
};
