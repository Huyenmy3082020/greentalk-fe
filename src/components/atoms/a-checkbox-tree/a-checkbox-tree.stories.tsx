import { useState } from "react";

import { ACheckboxTree } from "./a-checkbox-tree";

import type { CheckboxTreeItem } from "./a-checkbox-tree.types";
import type { Meta, StoryObj } from "@storybook/react-vite";

const meta: Meta<typeof ACheckboxTree> = {
  title: "Atoms/ACheckboxTree",
  component: ACheckboxTree,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
  },
};

export default meta;
type Story = StoryObj<typeof ACheckboxTree>;

// Mock data
const flatData: CheckboxTreeItem[] = [
  { id: "1", label: "Item 1" },
  { id: "2", label: "Item 2" },
  { id: "3", label: "Item 3" },
];

const nestedData: CheckboxTreeItem[] = [
  {
    id: "main-1",
    label: "デフォルトグループ(メイン)",
    children: [
      { id: "sub-1", label: "サブデフォルトグループ1" },
      { id: "sub-2", label: "サブデフォルトグループ2" },
      { id: "sub-3", label: "サブデフォルトグループ3" },
      { id: "sub-4", label: "サブデフォルトグループ4" },
    ],
  },
  {
    id: "test-1",
    label: "テスト用1(メイン)",
  },
  {
    id: "test-2",
    label: "テスト用2(メイン)",
  },
  {
    id: "main-test",
    label: "テスト用(Main)",
  },
];

const deepNestedData: CheckboxTreeItem[] = [
  {
    id: "root-1",
    label: "Root Level 1",
    children: [
      {
        id: "child-1-1",
        label: "Child 1.1",
        children: [
          { id: "grandchild-1-1-1", label: "Grandchild 1.1.1" },
          { id: "grandchild-1-1-2", label: "Grandchild 1.1.2" },
        ],
      },
      { id: "child-1-2", label: "Child 1.2" },
    ],
  },
  {
    id: "root-2",
    label: "Root Level 2",
    children: [
      { id: "child-2-1", label: "Child 2.1" },
      { id: "child-2-2", label: "Child 2.2" },
    ],
  },
];

// Interactive wrapper for stories
const InteractiveWrapper = ({
  items,
  initialValue = [],
}: {
  items: CheckboxTreeItem[];
  initialValue?: string[];
}) => {
  const [value, setValue] = useState<string[]>(initialValue);

  return (
    <div className="space-y-4">
      <ACheckboxTree items={items} value={value} onChange={setValue} />
      <div className="text-sm text-muted-foreground">
        <strong>Selected IDs:</strong> {value.length > 0 ? value.join(", ") : "None"}
      </div>
    </div>
  );
};

// Stories
export const Default: Story = {
  render: () => <InteractiveWrapper items={flatData} />,
};

export const PreSelected: Story = {
  render: () => (
    <InteractiveWrapper items={nestedData} initialValue={["sub-1", "sub-4", "test-1"]} />
  ),
};

export const SingleLevel: Story = {
  render: () => <InteractiveWrapper items={flatData} />,
};

export const MultiLevel: Story = {
  render: () => <InteractiveWrapper items={nestedData} />,
};

export const DeepNesting: Story = {
  render: () => <InteractiveWrapper items={deepNestedData} />,
};

export const PartialSelection: Story = {
  render: () => <InteractiveWrapper items={nestedData} initialValue={["sub-1", "sub-2"]} />,
};

export const AllSelected: Story = {
  render: () => (
    <InteractiveWrapper
      items={nestedData}
      initialValue={["main-1", "sub-1", "sub-2", "sub-3", "sub-4", "test-1", "test-2", "main-test"]}
    />
  ),
};

export const Disabled: Story = {
  args: {
    items: nestedData,
    value: ["sub-1", "test-1"],
    disabled: true,
  },
};

export const LargeDataset: Story = {
  render: () => {
    const largeData: CheckboxTreeItem[] = Array.from({ length: 5 }, (_, i) => ({
      id: `parent-${i}`,
      label: `Parent Group ${i + 1}`,
      children: Array.from({ length: 10 }, (_, j) => ({
        id: `parent-${i}-child-${j}`,
        label: `Child ${i + 1}.${j + 1}`,
      })),
    }));

    return <InteractiveWrapper items={largeData} />;
  },
};
