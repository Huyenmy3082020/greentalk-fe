import { Trash2Icon } from "lucide-react";
import React from "react";
import { useTranslation } from "react-i18next";

import type { CyclePatternControl, CycleRow } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";

import { AButton } from "@/components/atoms/a-button";
import { ACheckbox } from "@/components/atoms/a-checkbox";
import { ATree } from "@/components/atoms/a-tree";
import { Body2 } from "@/components/atoms/a-typography";
import { EMPTY_DATA } from "@/lib/constants";

const EMPTY_LIST: CyclePatternControl[] = [];

interface CyclePatternCellProps {
  rowId: string;
  list: CyclePatternControl[];
}

/**
 * Description: Standalone cell component for cycle pattern column.
 * Extracted to preserve ATree expanded state across table re-renders.
 * Uses useTranslation internally to avoid t prop reference changes breaking memo.
 */
const CyclePatternCell = React.memo<CyclePatternCellProps>(
  ({ rowId, list }) => {
    const { t } = useTranslation("surveillance-info-setting");

    return (
      <div className="flex flex-col gap-2 [ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {list.map((item, index) => {
          const limitTimeVal = item.limitTimeString || item.limitTime;

          return (
            <ATree
              key={index}
              items={[
                {
                  id: `${rowId}-${index}`,
                  label: (
                    <Body2>
                      {item.cyclePatternTime + " "} {t("panel.schedule.minute")}
                    </Body2>
                  ),
                  children: [
                    {
                      id: `${rowId}-${index}-1`,
                      label: (
                        <Body2 className="text-slate-500">
                          {t("table.cycle.inTimeAction")}: {item.controlFor || EMPTY_DATA}
                        </Body2>
                      ),
                    },
                    {
                      id: `${rowId}-${index}-2`,
                      label: (
                        <Body2 className="text-slate-500">
                          {t("table.cycle.endTimeAction")}: {item.controlEnd || EMPTY_DATA}
                        </Body2>
                      ),
                    },
                    {
                      id: `${rowId}-${index}-3`,
                      label: (
                        <Body2 className="text-slate-500">
                          {t("panel.schedule.continuousLimitTime")}:{" "}
                          {limitTimeVal && limitTimeVal !== EMPTY_DATA
                            ? `${limitTimeVal}${t("panel.schedule.minute")}`
                            : EMPTY_DATA}
                        </Body2>
                      ),
                    },
                  ],
                },
              ]}
            />
          );
        })}
      </div>
    );
  },
  (prev, next) => prev.rowId === next.rowId && prev.list === next.list,
);

CyclePatternCell.displayName = "CyclePatternCell";

interface GetOCycleSettingTableColumnProps {
  t: TFunction;
}

/**
 * Description: Builds column definitions for the Cycle surveillance setting table.
 * Uses ATree to render the cycle pattern in a tree view, following the project pattern.
 * @param {GetOCycleSettingTableColumnProps} props - Translation function and row removal callback
 * @returns {ColumnDef<CycleRow>[]} Column definitions for TanStack Table
 */
export function getOCycleSettingTableColumn({
  t,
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
      header: () => <Body2 className="font-bold text-slate-700">{t("panel.titleTime")}</Body2>,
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
      id: "cyclePattern",
      minSize: 260,
      header: () => (
        <Body2 className="font-bold text-slate-700">{t("table.cycle.cyclePattern")}</Body2>
      ),
      cell: ({ row }) => (
        <CyclePatternCell
          rowId={row.original.id}
          list={row.original.cyclePatternControlList ?? EMPTY_LIST}
        />
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      id: "actions",
      size: 50,
      minSize: 50,
      header: () => null,
      cell: ({ row, table }) => {
        const onRemove = table.options.meta?.removeRows;
        return (
          <AButton
            variant="ghost"
            size="icon"
            className="text-red-500 hover:text-red-600 hover:bg-red-50 w-8 h-8"
            onClick={() => onRemove?.([row.original.id])}
          >
            <Trash2Icon className="w-4 h-4" />
          </AButton>
        );
      },
      enableSorting: false,
      enableHiding: false,
    },
  ];
}
