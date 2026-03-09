import {
  AccountSettingIcon,
  AlarmCheckIcon,
  AlarmWarningIcon,
  ControlIcon,
  CSVIcon,
  DemandGrapIcon,
  DotIcon,
  EnglishIcon,
  GraphicIcon,
  JapanIcon,
  ListIcon,
  ManagementGrapIcon,
  PDFIcon,
  ReportIcon,
  SimpleGrapIcon,
  SolarViewIcon,
  TrendGrapIcon,
  UtilitiesIcon,
  VietNamIcon,
  WarningIcon,
} from "./index";

import type { AIconProps } from "./a-icon.types";
import type { Meta, StoryObj } from "@storybook/react-vite";

/**
 * Description: All custom SVG icons available in the a-icon directory.
 * Each icon accepts standard SVG props (width, height, fill, className, etc.).
 */

/** Registry of all icons with their display names */
const ICON_REGISTRY: Record<string, React.ComponentType<AIconProps>> = {
  AccountSettingIcon,
  AlarmCheckIcon,
  AlarmWarningIcon,
  ControlIcon,
  CSVIcon,
  DemandGrapIcon,
  DotIcon,
  EnglishIcon,
  GraphicIcon,
  JapanIcon,
  ListIcon,
  ManagementGrapIcon,
  PDFIcon,
  ReportIcon,
  SimpleGrapIcon,
  SolarViewIcon,
  TrendGrapIcon,
  UtilitiesIcon,
  VietNamIcon,
  WarningIcon,
};

const meta: Meta = {
  title: "Atoms/AIcon",
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  argTypes: {
    width: {
      control: { type: "number" },
      defaultValue: 32,
      description: "Icon width in pixels",
    },
    height: {
      control: { type: "number" },
      defaultValue: 32,
      description: "Icon height in pixels",
    },
    fill: {
      control: { type: "color" },
      description: "Icon fill color",
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Description: Gallery view showing all available icons in a grid layout.
 * Useful for browsing and identifying icons by name.
 */
export const AllIcons: Story = {
  render: (args) => (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(4, 1fr)",
        gap: "24px",
        padding: "24px",
      }}
    >
      {Object.entries(ICON_REGISTRY).map(([name, IconComponent]) => (
        <div
          key={name}
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "8px",
            padding: "16px",
            borderRadius: "8px",
            border: "1px solid #e5e7eb",
            minWidth: "140px",
          }}
        >
          <IconComponent width={32} height={32} {...args} />
          <span
            style={{
              fontSize: "11px",
              color: "#6b7280",
              textAlign: "center",
              wordBreak: "break-all",
            }}
          >
            {name}
          </span>
        </div>
      ))}
    </div>
  ),
};

/** Individual icon stories for detailed inspection */

export const AccountSetting: Story = {
  render: (args) => <AccountSettingIcon width={32} height={32} {...args} />,
};

export const AlarmCheck: Story = {
  render: (args) => <AlarmCheckIcon width={32} height={32} {...args} />,
};

export const AlarmWarning: Story = {
  render: (args) => <AlarmWarningIcon width={32} height={32} {...args} />,
};

export const Control: Story = {
  render: (args) => <ControlIcon width={32} height={32} {...args} />,
};

export const CSV: Story = {
  render: (args) => <CSVIcon width={32} height={32} {...args} />,
};

export const DemandGraph: Story = {
  render: (args) => <DemandGrapIcon width={32} height={32} {...args} />,
};

export const Dot: Story = {
  render: (args) => <DotIcon width={32} height={32} {...args} />,
};

export const English: Story = {
  render: (args) => <EnglishIcon width={32} height={32} {...args} />,
};

export const Graphic: Story = {
  render: (args) => <GraphicIcon width={32} height={32} {...args} />,
};

export const Japan: Story = {
  render: (args) => <JapanIcon width={32} height={32} {...args} />,
};

export const List: Story = {
  render: (args) => <ListIcon width={32} height={32} {...args} />,
};

export const ManagementGraph: Story = {
  render: (args) => <ManagementGrapIcon width={32} height={32} {...args} />,
};

export const PDF: Story = {
  render: (args) => <PDFIcon width={32} height={32} {...args} />,
};

export const Report: Story = {
  render: (args) => <ReportIcon width={32} height={32} {...args} />,
};

export const SimpleGraph: Story = {
  render: (args) => <SimpleGrapIcon width={32} height={32} {...args} />,
};

export const SolarView: Story = {
  render: (args) => <SolarViewIcon width={32} height={32} {...args} />,
};

export const TrendGraph: Story = {
  render: (args) => <TrendGrapIcon width={32} height={32} {...args} />,
};

export const Utilities: Story = {
  render: (args) => <UtilitiesIcon width={32} height={32} {...args} />,
};

export const VietNam: Story = {
  render: (args) => <VietNamIcon width={32} height={32} {...args} />,
};

export const Warning: Story = {
  render: (args) => <WarningIcon width={32} height={32} {...args} />,
};
