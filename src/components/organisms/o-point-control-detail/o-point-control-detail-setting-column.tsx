import { ArrowDownIcon, ArrowUpIcon, SquarePenIcon, Trash2Icon } from "lucide-react";
import { Link } from "react-router";

import { getSurveillanceTypeLabel } from "./o-point-control-detail-hepler";

import type { ControlSettingRow } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";

import { AButton } from "@/components/atoms/a-button";
import { ATableColumnHeader } from "@/components/atoms/a-table";
import { Body2 } from "@/components/atoms/a-typography";
import { ROUTES, serializeUrl } from "@/lib/configs";
import { EMPTY_DATA } from "@/lib/constants";

interface GetControlSettingColumnProps {
  t: TFunction;
  totalRows: number;
  isSelected?: (row: ControlSettingRow) => boolean;
  onSelect?: (row: ControlSettingRow) => void;
  onMoveUp?: (row: ControlSettingRow) => void;
  onMoveDown?: (row: ControlSettingRow) => void;
  onDelete?: (row: ControlSettingRow) => void;
}

/**
 * Description: Column definitions for the control setting table (制御設定一覧).
 * Uses ATableColumnHeader for sortable headers and radio buttons for row selection.
 * Hides move-up arrow for the first row and move-down arrow for the last row.
 * @param {GetControlSettingColumnProps} props - Translation function and action callbacks.
 * @returns {ColumnDef<ControlSettingRow>[]} Column definitions array.
 */
export function getControlSettingColumn({
  t,
  totalRows,
  isSelected,
  onSelect,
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
            checked={isSelected?.(row.original) ?? false}
            onChange={() => onSelect?.(row.original)}
            className="size-4 cursor-pointer accent-primary"
          />
        </div>
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: "surveillanceType",
      size: 140,
      minSize: 140,
      header: ({ column }) => (
        <ATableColumnHeader column={column} label={t("settingList.monitorType")} />
      ),
      cell: ({ row }) => (
        <Body2>{getSurveillanceTypeLabel(row.original.surveillanceType, t) || EMPTY_DATA}</Body2>
      ),
      enableColumnFilter: false,
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: "surveillanceName",
      size: 200,
      minSize: 200,
      header: ({ column }) => (
        <ATableColumnHeader column={column} label={t("settingList.monitorName")} />
      ),
      cell: ({ row }) => {
        const { controlPointId } = row.original;

        const { authorityFlag } = row.original;
        return (
          <div className="flex items-center justify-between gap-2">
            <Body2>{row.original.surveillanceName || EMPTY_DATA}</Body2>
            {authorityFlag === "1" && (
              <Link
                to={serializeUrl(ROUTES.DASHBOARD.UTILITY.SURVEILLANCE_INFO_DETAIL, {
                  pid: controlPointId,
                })}
              >
                <SquarePenIcon className="size-5 text-primary" />
              </Link>
            )}
          </div>
        );
      },
      enableColumnFilter: false,
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: "controlValue",
      size: 200,
      minSize: 200,
      header: ({ column }) => (
        <ATableColumnHeader column={column} label={t("settingList.controlContent")} />
      ),
      cell: ({ row }) => <Body2>{row.original.controlValue || EMPTY_DATA}</Body2>,
      enableColumnFilter: false,
      enableSorting: false,
      enableHiding: false,
    },
    {
      id: "priority",
      size: 80,
      minSize: 80,
      header: () => (
        <span className="text-sm font-medium text-foreground">{t("settingList.priority")}</span>
      ),
      cell: ({ row }) => {
        const isFirst = row.index === 0;
        const isLast = row.index === totalRows - 1;

        return (
          <div className="flex items-center gap-1">
            <AButton
              className={isFirst ? "invisible" : ""}
              variant="ghost"
              size="icon-sm"
              onClick={() => onMoveUp?.(row.original)}
            >
              <ArrowUpIcon className="size-4 text-primary" />
            </AButton>
            {!isLast && (
              <AButton
                className={isLast ? "invisible" : ""}
                variant="ghost"
                size="icon-sm"
                onClick={() => onMoveDown?.(row.original)}
              >
                <ArrowDownIcon className="size-4 text-amber-500" />
              </AButton>
            )}
          </div>
        );
      },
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
          <AButton variant="ghost" size="icon-sm" onClick={() => onDelete(row.original)}>
            <Trash2Icon className="size-4 text-red-500" />
          </AButton>
        ),
      enableSorting: false,
      enableHiding: false,
    },
  ];
}
