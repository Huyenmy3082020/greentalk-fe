import { CheckIcon, CreditCardIcon, InfoIcon, LoaderIcon, SearchIcon } from "lucide-react";

import { AButton } from "../a-button";

import { AInputGroup } from "./a-input-group";

import type { Meta, StoryObj } from "@storybook/react-vite";

import { Spinner } from "@/components/ui/spinner";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

const meta: Meta<typeof AInputGroup> = {
  title: "Atoms/AInputGroup",
  component: AInputGroup,
  parameters: {
    layout: "centered",
  },
  argTypes: {
    disabled: {
      control: "boolean",
    },
  },
  args: {},
  tags: ["autodocs"],
};

export default meta;

type Story = StoryObj<typeof AInputGroup>;

export const Default: Story = {
  args: {
    placeholder: "Tìm kiếm...",
  },
};

export const startAddon: Story = {
  args: {
    placeholder: "Tìm kiếm...",
    startAddon: <SearchIcon />,
  },
};

export const endAddon: Story = {
  args: {
    placeholder: "Tìm kiếm...",
    endAddon: <CheckIcon />,
  },
};

export const BothIcon: Story = {
  args: {
    placeholder: "Card number...",
    startAddon: <CreditCardIcon />,
    endAddon: <CheckIcon />,
  },
};

export const WithTooltip: Story = {
  args: {
    placeholder: "Enter password",
    endAddon: (
      <Tooltip>
        <TooltipTrigger asChild>
          <AButton variant="ghost" aria-label="Info" size="icon-sm">
            <InfoIcon />
          </AButton>
        </TooltipTrigger>
        <TooltipContent>
          <p>Password must be at least 8 characters</p>
        </TooltipContent>
      </Tooltip>
    ),
  },
};

export const WithSpinner: Story = {
  render: (args) => (
    <div className="grid w-full max-w-sm gap-4">
      <AInputGroup {...args} placeholder="Searching..." endAddon={<Spinner />} disabled />
      <AInputGroup {...args} placeholder="Processing..." startAddon={<Spinner />} disabled />
      <AInputGroup
        {...args}
        placeholder="Saving changes..."
        endAddon={
          <>
            Saving...
            <Spinner />
          </>
        }
        disabled
      />
      <AInputGroup
        placeholder="Refreshing data..."
        startAddon={<LoaderIcon className="animate-spin" />}
        endAddon="Please wait..."
        disabled
      />
    </div>
  ),
};
