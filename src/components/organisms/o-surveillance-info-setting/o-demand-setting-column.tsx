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
  language?: string;
}

const formatPair = (trigger: string, restore: string) => {
  if (!trigger && !restore) return EMPTY_DATA;
  return `${trigger || EMPTY_DATA}/${restore || EMPTY_DATA}`;
};

const renderLevelHeader = (triggerText: string, levelText: string, language?: string) => {
  if (language?.startsWith("vi")) {
    return (
      <Body2 className="font-bold text-slate-700 text-center">
        {triggerText}
        <br />
        {levelText}
      </Body2>
    );
  }
  return (
    <Body2 className="font-bold text-slate-700 text-center">
      {levelText}
      <br />
      {triggerText}
    </Body2>
  );
};

export function getODemandSettingTableColumn({
  t,
  removeRows,
  language = "vi",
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
      header: () =>
        renderLevelHeader(
          t("table.demand.triggerRestoreValue"),
          t("table.demand.noteLight"),
          language,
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
      header: () =>
        renderLevelHeader(
          t("table.demand.triggerRestoreValue"),
          t("table.demand.noteHeavy"),
          language,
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
      header: () =>
        renderLevelHeader(
          t("table.demand.triggerRestoreValue"),
          t("table.demand.alertLight"),
          language,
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
      header: () =>
        renderLevelHeader(
          t("table.demand.triggerRestoreValue"),
          t("table.demand.alertHeavy"),
          language,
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
