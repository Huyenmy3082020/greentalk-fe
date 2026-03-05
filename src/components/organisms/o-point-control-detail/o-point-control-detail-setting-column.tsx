import { ArrowDownIcon, ArrowUpIcon, SquarePenIcon, Trash2Icon } from "lucide-react";

import type { ControlSettingRow } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";

import { ATableColumnHeader } from "@/components/atoms/a-table";
import { EMPTY_DATA } from "@/lib/constants";

interface GetControlSettingColumnProps {
  t: TFunction;
  selectedId?: string;
  onSelect?: (row: ControlSettingRow) => void;
  onEdit?: (row: ControlSettingRow) => void;
  onMoveUp?: (row: ControlSettingRow) => void;
  onMoveDown?: (row: ControlSettingRow) => void;
  onDelete?: (row: ControlSettingRow) => void;
}

/**
 * Description: Column definitions for the control setting table (制御設定一覧).
 * Uses ATableColumnHeader for sortable headers and radio buttons for row selection.
 * The 優先度 header is for the actions column (up/down/delete), not a separate data column.
 * @param {GetControlSettingColumnProps} props - Translation function and action callbacks.
 * @returns {ColumnDef<ControlSettingRow>[]} Column definitions array.
 */
export function getControlSettingColumn({
  t,
  selectedId,
  onSelect,
  onEdit,
  onMoveUp,
  onMoveDown,
  onDelete,
}: GetControlSettingColumnProps): ColumnDef<ControlSettingRow>[] {
  return [
    {
      id: "select",
      size: 40,
      minSize: 40,
      header: () => null,
      cell: ({ row }) => (
        <div className="flex items-center justify-center">
          <input
            type="radio"
            name="control-setting-select"
            checked={selectedId === row.original.id}
            onChange={() => onSelect?.(row.original)}
            className="size-4 cursor-pointer accent-primary"
          />
        </div>
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: "monitorType",
      size: 140,
      minSize: 140,
      header: ({ column }) => (
        <ATableColumnHeader column={column} label={t("settingList.monitorType")} />
      ),
      cell: ({ row }) => row.original.monitorType || EMPTY_DATA,
      enableColumnFilter: false,
      enableHiding: false,
    },
    {
      accessorKey: "monitorName",
      size: 200,
      minSize: 200,
      header: ({ column }) => (
        <ATableColumnHeader column={column} label={t("settingList.monitorName")} />
      ),
      cell: ({ row }) => (
        <div className="flex items-center justify-between gap-2">
          <span>{row.original.monitorName || EMPTY_DATA}</span>
          {onEdit && (
            <button
              type="button"
              onClick={() => onEdit(row.original)}
              className="text-primary hover:text-primary/80"
            >
              <SquarePenIcon className="size-4" />
            </button>
          )}
        </div>
      ),
      enableColumnFilter: false,
      enableHiding: false,
    },
    {
      accessorKey: "controlContent",
      size: 200,
      minSize: 200,
      header: ({ column }) => (
        <ATableColumnHeader column={column} label={t("settingList.controlContent")} />
      ),
      cell: ({ row }) => row.original.controlContent || EMPTY_DATA,
      enableColumnFilter: false,
      enableHiding: false,
    },
    {
      id: "priority",
      size: 80,
      minSize: 80,
      header: () => (
        <span className="text-sm font-medium text-foreground">{t("settingList.priority")}</span>
      ),
      cell: ({ row }) => (
        <div className="flex items-center gap-1">
          {onMoveUp && (
            <button
              type="button"
              onClick={() => onMoveUp(row.original)}
              className="rounded p-1 hover:bg-gray-100"
            >
              <ArrowUpIcon className="size-4 text-primary" />
            </button>
          )}
          {onMoveDown && (
            <button
              type="button"
              onClick={() => onMoveDown(row.original)}
              className="rounded p-1 hover:bg-gray-100"
            >
              <ArrowDownIcon className="size-4 text-amber-500" />
            </button>
          )}
        </div>
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      id: "delete",
      size: 50,
      minSize: 50,
      header: () => null,
      cell: ({ row }) =>
        onDelete && (
          <button
            type="button"
            onClick={() => onDelete(row.original)}
            className="rounded p-1 hover:bg-gray-100"
          >
            <Trash2Icon className="size-4 text-red-500" />
          </button>
        ),
      enableSorting: false,
      enableHiding: false,
    },
  ];
}
