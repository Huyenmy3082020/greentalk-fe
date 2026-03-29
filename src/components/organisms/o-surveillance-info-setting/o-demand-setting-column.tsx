import { Trash2Icon } from "lucide-react";

import type { DemandRow } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";

import { AButton } from "@/components/atoms/a-button";
import { ACheckbox } from "@/components/atoms/a-checkbox";
import { Body2 } from "@/components/atoms/a-typography";
import { EMPTY_DATA } from "@/lib/constants";

interface GetODemandSettingTableColumnProps {
  t: TFunction;
  removeRows: (rowIds: string[]) => void;
}

const formatPair = (trigger: string, restore: string) => {
  if (!trigger && !restore) return EMPTY_DATA;
  return `${trigger || EMPTY_DATA}/${restore || EMPTY_DATA}`;
};

export function getODemandSettingTableColumn({
  t,
  removeRows,
}: GetODemandSettingTableColumnProps): ColumnDef<DemandRow>[] {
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
            {/* {r.startHour}
            {t("time.hour")}
            {r.startMinute}
            {t("time.minute")}〜{r.endHour}
            {t("time.hour")}
            {r.endMinute}
            {t("time.minute")} */}
            {r.startHour}:{r.startMinute}〜{r.endHour}:{r.endMinute}
          </Body2>
        );
      },
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: "targetValue",
      size: 120,
      minSize: 120,
      header: () => (
        <Body2 className="font-bold text-slate-700">{t("table.demand.targetValue")}</Body2>
      ),
      cell: ({ row }) => (
        <Body2 className="text-slate-800">{row.original.targetValue || EMPTY_DATA}</Body2>
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      id: "noteLight",
      size: 120,
      minSize: 120,
      header: () => (
        <Body2 className="font-bold text-slate-700">
          {t("table.demand.noteLight")}
          <br />
          {t("table.demand.triggerRestoreValue")}
        </Body2>
      ),
      cell: ({ row }) => (
        <Body2 className="text-slate-800">
          {formatPair(row.original.noteLightTrigger, row.original.noteLightRestore)}
        </Body2>
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      id: "noteHeavy",
      size: 120,
      minSize: 120,
      header: () => (
        <Body2 className="font-bold text-slate-700">
          {t("table.demand.noteHeavy")}
          <br />
          {t("table.demand.triggerRestoreValue")}
        </Body2>
      ),
      cell: ({ row }) => (
        <Body2 className="text-slate-800">
          {formatPair(row.original.noteHeavyTrigger, row.original.noteHeavyRestore)}
        </Body2>
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      id: "alertLight",
      size: 120,
      minSize: 120,
      header: () => (
        <Body2 className="font-bold text-slate-700">
          {t("table.demand.alertLight")}
          <br />
          {t("table.demand.triggerRestoreValue")}
        </Body2>
      ),
      cell: ({ row }) => (
        <Body2 className="text-slate-800">
          {formatPair(row.original.alertLightTrigger, row.original.alertLightRestore)}
        </Body2>
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      id: "alertHeavy",
      size: 120,
      minSize: 120,
      header: () => (
        <Body2 className="font-bold text-slate-700">
          {t("table.demand.alertHeavy")}
          <br />
          {t("table.demand.triggerRestoreValue")}
        </Body2>
      ),
      cell: ({ row }) => (
        <Body2 className="text-slate-800">
          {formatPair(row.original.alertHeavyTrigger, row.original.alertHeavyRestore)}
        </Body2>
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
