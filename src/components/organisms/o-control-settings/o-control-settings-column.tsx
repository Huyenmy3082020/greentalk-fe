import type { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";

import { ACheckbox } from "@/components/atoms/a-checkbox";
import { ASelect } from "@/components/atoms/a-select";
import { ATableColumnHeader } from "@/components/atoms/a-table";
import { TABLE_CONFIG } from "@/lib/configs";
import {
  ControlSettingsModeValue,
  type ControlSettingsRow,
  type ControlSettingsMode,
} from "@/types";

/** Setting value options for per-row select */
const SETTING_VALUE_OPTIONS = [
  { label: "ON", value: "ON" },
  { label: "OFF", value: "OFF" },
];

interface GetControlSettingsColumnProps {
  t: TFunction;
  mode: ControlSettingsMode;
  onSettingValueChange?: (rowIndex: number, value: string) => void;
}

/**
 * Description: Generate column definitions for control settings table.
 * Setting value column uses ASelect dropdown per-row.
 * @param {GetControlSettingsColumnProps} props - Column config props.
 * @returns {ColumnDef<ControlSettingsRow>[]} - Array of column definitions.
 */
export function getControlSettingsColumn({
  t,
  mode,
  onSettingValueChange,
}: GetControlSettingsColumnProps): ColumnDef<ControlSettingsRow>[] {
  return [
    {
      id: "select",
      size: 48,
      minSize: 48,
      header: ({ table }) => (
        <ACheckbox
          checked={
            table.getIsAllPageRowsSelected() ||
            (table.getIsSomePageRowsSelected() && "indeterminate")
          }
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all"
        />
      ),
      cell: ({ row }) => (
        <ACheckbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label="Select row"
        />
      ),
      enableSorting: false,
      enableHiding: false,
    },

    {
      accessorKey: "pointType",
      size: 120,
      minSize: 120,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("table.pointType")} />,
      enableColumnFilter: false,
      enableHiding: false,
    },

    {
      accessorKey: "pointId",
      size: 80,
      minSize: 80,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("table.pointId")} />,
      enableColumnFilter: false,
      enableHiding: false,
    },

    {
      accessorKey: "pointName",
      size: 200,
      minSize: 200,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("table.pointName")} />,
      cell: ({ row }) => row.original.pointName ?? TABLE_CONFIG.cellEmpty,
      enableColumnFilter: false,
      enableHiding: false,
    },

    {
      accessorKey: "currentValue",
      size: 140,
      minSize: 140,
      header: ({ column }) => (
        <ATableColumnHeader column={column} label={t("table.currentValue")} />
      ),
      cell: ({ row }) => row.original.currentValue ?? TABLE_CONFIG.cellEmpty,
      enableColumnFilter: false,
      enableHiding: false,
    },

    {
      accessorKey: "settingValue",
      size: 180,
      minSize: 180,
      header: () => (
        <span className="text-sm font-medium text-foreground">
          {t("section2.individualSettingValue")}
        </span>
      ),
      cell: ({ row }) => (
        <ASelect
          id={`setting-value-${row.original.pointId}`}
          name={`settingValue-${row.original.pointId}`}
          options={SETTING_VALUE_OPTIONS}
          value={row.original.settingValue}
          onChange={(val) => onSettingValueChange?.(row.index, val)}
          size="sm"
          disabled={mode === ControlSettingsModeValue.BATCH}
        />
      ),
      enableSorting: false,
      enableHiding: false,
    },

    {
      accessorKey: "controlResult",
      size: 140,
      minSize: 140,
      header: ({ column }) => (
        <ATableColumnHeader column={column} label={t("table.controlResult")} />
      ),
      cell: ({ row }) => {
        const result = row.original.controlResult;
        if (!result) return TABLE_CONFIG.cellEmpty;

        return <span className={result === "失敗" ? "text-destructive" : ""}>{result}</span>;
      },
      enableColumnFilter: false,
      enableHiding: false,
    },

    {
      accessorKey: "remarks",
      size: 160,
      minSize: 160,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("table.remarks")} />,
      cell: ({ row }) => {
        const remarks = row.original.remarks;
        if (!remarks) return TABLE_CONFIG.cellEmpty;

        return <span className="text-destructive text-xs">{remarks}</span>;
      },
      enableColumnFilter: false,
      enableHiding: false,
    },
  ];
}
