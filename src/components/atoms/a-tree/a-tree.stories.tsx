import { FileText, Folder, Settings, Users } from "lucide-react";

import { ATree } from "./a-tree";

import type { ATreeProps } from "./a-tree.types";
import type { Meta, StoryObj } from "@storybook/react-vite";

const demoItems: ATreeProps["items"] = [
  {
    id: "node-1",
    label: "Tổng quan",
    defaultOpen: true,
    children: [
      { id: "node-1-1", label: "Dashboard" },
      { id: "node-1-2", label: "Báo cáo tuần" },
      { id: "node-1-3", label: "Thống kê" },
    ],
  },
  {
    id: "node-2",
    label: "Nhân sự",
    children: [
      { id: "node-2-1", label: "Danh sách nhân viên" },
      { id: "node-2-2", label: "Phòng ban" },
      { id: "node-2-3", label: "Quyền & vai trò" },
    ],
  },
  {
    id: "node-3",
    label: "Cấu hình",
    children: [
      { id: "node-3-1", label: "Thông tin công ty" },
      { id: "node-3-2", label: "Tích hợp" },
    ],
  },
];

const meta: Meta<typeof ATree> = {
  title: "Atoms/ATree",
  component: ATree,
  parameters: {
    layout: "padded",
  },
  tags: ["autodocs"],
  args: {
    items: demoItems,
  },
  argTypes: {
    items: {
      control: "object",
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <div className="w-[360px] rounded-md border bg-background p-4">
      <ATree {...args} />
    </div>
  ),
};

export const WithIcons: Story = {
  render: (args) => (
    <div className="w-[360px] rounded-md border bg-background p-4">
      <ATree {...args} />
    </div>
  ),
  args: {
    items: [
      {
        id: "node-a",
        label: (
          <span className="inline-flex items-center gap-2">
            <Folder className="h-4 w-4" />
            Dự án
          </span>
        ),
        defaultOpen: true,
        children: [
          {
            id: "node-a1",
            label: (
              <span className="inline-flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Tài liệu
              </span>
            ),
          },
          {
            id: "node-a2",
            label: (
              <span className="inline-flex items-center gap-2">
                <Users className="h-4 w-4" />
                Thành viên
              </span>
            ),
          },
        ],
      },
      {
        id: "node-b",
        label: (
          <span className="inline-flex items-center gap-2">
            <Settings className="h-4 w-4" />
            Thiết lập
          </span>
        ),
        children: [
          { id: "node-b1", label: "Thông báo" },
          { id: "node-b2", label: "Bảo mật" },
        ],
      },
    ],
  },
};

export const ManyItems: Story = {
  render: (args) => (
    <div className="w-[360px] rounded-md border bg-background p-4">
      <ATree {...args} />
    </div>
  ),
  args: {
    items: [
      {
        id: "node-long",
        label: "Danh mục (20 items)",
        defaultOpen: true,
        children: Array.from({ length: 20 }, (_, i) => ({
          id: `node-${i + 1}`,
          label: `Mục ${i + 1}`,
        })),
      },
    ],
  },
};

export const Empty: Story = {
  render: (args) => (
    <div className="w-[360px] rounded-md border bg-background p-4">
      <ATree {...args} />
      <div className="mt-3 text-sm text-muted-foreground">Không có dữ liệu.</div>
    </div>
  ),
  args: {
    items: [],
  },
};
