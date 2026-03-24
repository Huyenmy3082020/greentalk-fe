import { Trash2Icon } from "lucide-react";

import type { CycleRow } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";

import { AButton } from "@/components/atoms/a-button";
import { ACheckbox } from "@/components/atoms/a-checkbox";
import { ATree } from "@/components/atoms/a-tree";
import { Body2 } from "@/components/atoms/a-typography";

interface GetOCycleSettingTableColumnProps {
  t: TFunction;
  removeRows: (rowIds: string[]) => void;
}

/**
 * Description: Builds column definitions for the Cycle surveillance setting table.
 * Uses ATree to render the cycle pattern in a tree view, following the project pattern.
 * @param {GetOCycleSettingTableColumnProps} props - Translation function and row removal callback
 * @returns {ColumnDef<CycleRow>[]} Column definitions for TanStack Table
 */
export function getOCycleSettingTableColumn({
  t,
  removeRows,
}: GetOCycleSettingTableColumnProps): ColumnDef<CycleRow>[] {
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
      id: "cyclePattern",
      minSize: 260,
      header: () => (
        <Body2 className="font-bold text-slate-700">{t("table.cycle.cyclePattern")}</Body2>
      ),
      cell: ({ row }) => {
        const { cyclePatternId, cyclePatternName } = row.original;

        return (
          <ATree
            items={[
              {
                id: cyclePatternId,
                label: <Body2>{cyclePatternName}</Body2>,
                children: [
                  {
                    id: `${cyclePatternId}-detail`,
                    label: <Body2 className="text-slate-500">ID: {cyclePatternId}</Body2>,
                  },
                ],
              },
            ]}
          />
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
