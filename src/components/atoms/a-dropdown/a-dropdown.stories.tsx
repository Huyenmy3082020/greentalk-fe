import {
  Cloud,
  CreditCard,
  Github,
  Keyboard,
  LifeBuoy,
  LogOut,
  Mail,
  MessageSquare,
  Plus,
  PlusCircle,
  Settings,
  User,
  UserPlus,
  Users,
} from "lucide-react";

import { AButton } from "../a-button/a-button";

import { ADropdown } from "./a-dropdown";

import type { Meta, StoryObj } from "@storybook/react-vite";

const meta: Meta<typeof ADropdown> = {
  title: "Atoms/ADropdown",
  component: ADropdown,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
  },
} satisfies Meta<typeof ADropdown>;

export default meta;
type Story = StoryObj<typeof meta>;

// Stories using simple options prop
export const Simple: Story = {
  render: (args) => (
    <ADropdown {...args}>
      <AButton variant="outline">Open Menu</AButton>
    </ADropdown>
  ),
  args: {
    options: [
      { key: "profile", label: "Profile" },
      { key: "billing", label: "Billing" },
      { key: "settings", label: "Settings" },
    ],
  },
};

export const WithIcons: Story = {
  render: (args) => (
    <ADropdown {...args}>
      <AButton variant="outline">Open Menu</AButton>
    </ADropdown>
  ),
  args: {
    options: [
      {
        key: "profile",
        label: "Profile",
        icon: <User className="mr-2 h-4 w-4" />,
      },
      {
        key: "billing",
        label: "Billing",
        icon: <CreditCard className="mr-2 h-4 w-4" />,
      },
      {
        key: "settings",
        label: "Settings",
        icon: <Settings className="mr-2 h-4 w-4" />,
      },
    ],
  },
};

export const WithShortcuts: Story = {
  render: (args) => (
    <ADropdown {...args}>
      <AButton variant="outline">Open Menu</AButton>
    </ADropdown>
  ),
  args: {
    options: [
      {
        key: "profile",
        label: "Profile",
        shortcut: "⇧⌘P",
      },
      {
        key: "billing",
        label: "Billing",
        shortcut: "⌘B",
      },
      {
        key: "settings",
        label: "Settings",
        shortcut: "⌘S",
      },
    ],
  },
};

export const WithLoading: Story = {
  render: (args) => (
    <ADropdown {...args}>
      <AButton variant="outline">Open Menu</AButton>
    </ADropdown>
  ),
  args: {
    options: [
      { key: "profile", label: "Profile" },
      { key: "billing", label: "Billing", loading: true },
      { key: "settings", label: "Settings" },
    ],
  },
};

export const WithDisabled: Story = {
  render: (args) => (
    <ADropdown {...args}>
      <AButton variant="outline">Open Menu</AButton>
    </ADropdown>
  ),
  args: {
    options: [
      { key: "profile", label: "Profile" },
      { key: "billing", label: "Billing", disabled: true },
      { key: "settings", label: "Settings" },
    ],
  },
};

// Stories using groups prop for complex scenarios
export const WithGroups: Story = {
  render: (args) => (
    <ADropdown {...args}>
      <AButton variant="outline">Open Menu</AButton>
    </ADropdown>
  ),
  args: {
    groups: [
      {
        key: "group-1",
        label: "My Account",
        items: [
          { key: "profile", label: "Profile" },
          { key: "billing", label: "Billing" },
          { key: "settings", label: "Settings" },
        ],
      },
      {
        key: "group-2",
        label: "Team",
        items: [
          { key: "team-1", label: "Team Settings" },
          { key: "team-2", label: "New Team" },
        ],
      },
    ],
  },
};

export const WithSubMenu: Story = {
  render: (args) => (
    <ADropdown {...args}>
      <AButton variant="outline">Open Menu</AButton>
    </ADropdown>
  ),
  args: {
    groups: [
      {
        key: "group-1",
        items: [
          {
            key: "invite",
            label: "Invite users",
            icon: <UserPlus className="mr-2 h-4 w-4" />,
            children: [
              {
                key: "email",
                label: "Email",
                icon: <Mail className="mr-2 h-4 w-4" />,
              },
              {
                key: "message",
                label: "Message",
                icon: <MessageSquare className="mr-2 h-4 w-4" />,
              },
              {
                key: "more",
                label: "More...",
                icon: <PlusCircle className="mr-2 h-4 w-4" />,
              },
            ],
          },
          {
            key: "new-team",
            label: "New Team",
            icon: <Plus className="mr-2 h-4 w-4" />,
          },
        ],
      },
    ],
  },
};

export const ComplexExample: Story = {
  render: (args) => (
    <ADropdown {...args}>
      <AButton variant="outline">Open Menu</AButton>
    </ADropdown>
  ),
  args: {
    groups: [
      {
        key: "user-info",
        label: "My Account",
        items: [
          {
            key: "profile",
            label: "Profile",
            icon: <User className="mr-2 h-4 w-4" />,
            shortcut: "⇧⌘P",
          },
          {
            key: "billing",
            label: "Billing",
            icon: <CreditCard className="mr-2 h-4 w-4" />,
            shortcut: "⌘B",
          },
          {
            key: "settings",
            label: "Settings",
            icon: <Settings className="mr-2 h-4 w-4" />,
            shortcut: "⌘S",
          },
          {
            key: "keyboard",
            label: "Keyboard shortcuts",
            icon: <Keyboard className="mr-2 h-4 w-4" />,
            shortcut: "⌘K",
          },
        ],
      },
      {
        key: "team",
        label: "Team",
        items: [
          {
            key: "team-item",
            label: "Team",
            icon: <Users className="mr-2 h-4 w-4" />,
            children: [
              {
                key: "invite",
                label: "Invite users",
                icon: <UserPlus className="mr-2 h-4 w-4" />,
                children: [
                  {
                    key: "email",
                    label: "Email",
                    icon: <Mail className="mr-2 h-4 w-4" />,
                  },
                  {
                    key: "message",
                    label: "Message",
                    icon: <MessageSquare className="mr-2 h-4 w-4" />,
                  },
                ],
              },
              {
                key: "new-team",
                label: "New Team",
                icon: <PlusCircle className="mr-2 h-4 w-4" />,
                shortcut: "⌘+T",
              },
            ],
          },
        ],
      },
      {
        key: "external",
        items: [
          {
            key: "github",
            label: "GitHub",
            icon: <Github className="mr-2 h-4 w-4" />,
          },
          {
            key: "support",
            label: "Support",
            icon: <LifeBuoy className="mr-2 h-4 w-4" />,
          },
          {
            key: "api",
            label: "API",
            icon: <Cloud className="mr-2 h-4 w-4" />,
            disabled: true,
          },
        ],
      },
      {
        key: "logout-group",
        items: [
          {
            key: "logout",
            label: "Log out",
            icon: <LogOut className="mr-2 h-4 w-4" />,
            shortcut: "⇧⌘Q",
          },
        ],
      },
    ],
  },
};
