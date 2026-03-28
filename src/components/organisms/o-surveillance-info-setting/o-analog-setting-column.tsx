import { Trash2Icon } from "lucide-react";

import type { AnalogRow } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";

import { AButton } from "@/components/atoms/a-button";
import { ACheckbox } from "@/components/atoms/a-checkbox";
import { Body2 } from "@/components/atoms/a-typography";
import { EMPTY_DATA } from "@/lib/constants";

interface GetOAnalogSettingTableColumnProps {
  t: TFunction;
  removeRows: (rowIds: string[]) => void;
}

/**
 * Description: Builds column definitions for the Analog surveillance setting table.
 * @param {GetOAnalogSettingTableColumnProps} props - Translation function and row removal callback
 * @returns {ColumnDef<AnalogRow>[]} Column definitions for TanStack Table
 */
export function getOAnalogSettingTableColumn({
  t,
  removeRows,
}: GetOAnalogSettingTableColumnProps): ColumnDef<AnalogRow>[] {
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
      id: "time",
      size: 200,
      minSize: 200,
      header: () => <Body2 className="font-bold text-slate-700">{t("panel.titleTime")}</Body2>,
      cell: ({ row }) => {
        const r = row.original;
        return (
          <Body2 className="text-slate-800">
            {r.startHour}
            {t("time.hour")}
            {r.startMinute}
            {t("time.minute")}〜{r.endHour}
            {t("time.hour")}
            {r.endMinute}
            {t("time.minute")}
          </Body2>
        );
      },
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: "upperLimitTrigger",
      size: 120,
      minSize: 120,
      header: () => (
        <Body2 className="font-bold text-slate-700">{t("table.analog.upperLimitTrigger")}</Body2>
      ),
      cell: ({ row }) => (
        <Body2 className="text-slate-800">{row.original.upperLimitTrigger || EMPTY_DATA}</Body2>
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: "upperLimitRestore",
      size: 120,
      minSize: 120,
      header: () => (
        <Body2 className="font-bold text-slate-700">{t("table.analog.upperLimitRestore")}</Body2>
      ),
      cell: ({ row }) => (
        <Body2 className="text-slate-800">{row.original.upperLimitRestore || EMPTY_DATA}</Body2>
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: "lowerLimitTrigger",
      size: 120,
      minSize: 120,
      header: () => (
        <Body2 className="font-bold text-slate-700">{t("table.analog.lowerLimitTrigger")}</Body2>
      ),
      cell: ({ row }) => (
        <Body2 className="text-slate-800">{row.original.lowerLimitTrigger || EMPTY_DATA}</Body2>
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: "lowerLimitRestore",
      size: 120,
      minSize: 120,
      header: () => (
        <Body2 className="font-bold text-slate-700">{t("table.analog.lowerLimitRestore")}</Body2>
      ),
      cell: ({ row }) => (
        <Body2 className="text-slate-800">{row.original.lowerLimitRestore || EMPTY_DATA}</Body2>
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      id: "actions",
      size: 50,
      minSize: 50,
      header: () => null,
      cell: ({ row }) => (
        <AButton
          variant="ghost"
          size="icon"
          className="text-red-500 hover:text-red-600 hover:bg-red-50 w-8 h-8"
          onClick={() => removeRows([row.original.id])}
        >
          <Trash2Icon className="w-4 h-4" />
        </AButton>
      ),
      enableSorting: false,
      enableHiding: false,
    },
  ];
}
