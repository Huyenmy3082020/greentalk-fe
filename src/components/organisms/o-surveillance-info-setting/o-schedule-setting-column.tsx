import { Trash2Icon } from "lucide-react";

import type { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";

import { AButton } from "@/components/atoms/a-button";
import { ACheckbox } from "@/components/atoms/a-checkbox";
import { Body2 } from "@/components/atoms/a-typography";
import { EMPTY_DATA } from "@/lib/constants";
import { type ScheduleRow } from "@/types";

interface GetOScheduleSettingTableColumnProps {
  t: TFunction;
  removeRows: (rowIds: string[]) => void;
  pointType: string;
}

/**
 * Description: Builds column definitions for the Schedule surveillance setting table.
 * @param {GetOScheduleSettingTableColumnProps} props - Translation function and row removal callback
 * @returns {ColumnDef<ScheduleRow>[]} Column definitions for TanStack Table
 */
export function getOScheduleSettingTableColumn({
  t,
  removeRows,
  // pointType,
}: GetOScheduleSettingTableColumnProps): ColumnDef<ScheduleRow>[] {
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
      header: () => <Body2 className="font-bold text-slate-700">{t("table.time")}</Body2>,
      cell: ({ row }) => {
        const r = row.original;
        return (
          <Body2 className="text-slate-800">
            {r.startHour}:{r.startMinute}〜{r.endHour}:{r.endMinute}
          </Body2>
        );
      },
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: "inTimeAction",
      size: 150,
      minSize: 150,
      header: () => (
        <Body2 className="font-bold text-slate-700 whitespace-pre-line leading-tight">
          {t("table.schedule.inTimeAction")}
        </Body2>
      ),
      cell: ({ row }) => (
        <Body2 className="text-slate-800">
          {row.original.analogValue || row.original.inTimeAction || EMPTY_DATA}
        </Body2>
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: "endTimeAction",
      size: 150,
      minSize: 150,
      header: () => (
        <Body2 className="font-bold text-slate-700 whitespace-pre-line leading-tight">
          {t("table.schedule.endTimeAction")}
        </Body2>
      ),
      cell: ({ row }) => (
        <Body2 className="text-slate-800">
          {row.original.analogValueEnd || row.original.endTimeAction || EMPTY_DATA}
        </Body2>
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: "continuousLimitTime",
      size: 120,
      minSize: 120,
      header: () => (
        <Body2 className="font-bold text-slate-700 whitespace-pre-line leading-tight">
          {t("panel.schedule.continuousLimitTime")}
        </Body2>
      ),
      cell: ({ row }) => {
        const value = row.original.continuousLimitTime;
        return (
          <Body2 className="text-slate-800">
            {value && value !== EMPTY_DATA && value !== "-"
              ? `${value}`
              : // ? pointType === PointType.DO
                // ? `${value}`
                // : `${value} ${t("panel.schedule.minute")}`
                EMPTY_DATA}
          </Body2>
        );
      },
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
