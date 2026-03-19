import { Trash2Icon } from "lucide-react";

import {
  formatSurveillanceTermMonitoringPeriod,
  getSurveillanceTermMonitoringPeriod,
} from "./o-surveillance-term.helper";

import type { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";

import { AButton } from "@/components/atoms/a-button";
import { ATableColumnHeader, type ATableRowAction } from "@/components/atoms/a-table";
import { EMPTY_DATA } from "@/lib/constants";
import { SurveillanceTermPeriod, type MonitoringPeriod } from "@/types";

interface Props {
  t: TFunction;
  year: number;
  selectRow: MonitoringPeriod | null;
  onSelectRow: (selectRow: MonitoringPeriod | null) => void;
  setRowAction: (rowsAction: ATableRowAction<MonitoringPeriod>) => void;
}
export const getOSurveillanceTermMonitoringColumns = ({
  t,
  year,
  selectRow,
  onSelectRow,
  setRowAction,
}: Props): ColumnDef<MonitoringPeriod>[] => {
  return [
    {
      id: "select",
      header: () => null,
      cell: ({ row }) => {
        const periodId = row.original.periodId;
        const checked = selectRow?.periodId === periodId;

        return (
          <input
            checked={checked}
            onChange={() => onSelectRow(row.original)}
            type="radio"
            className="size-4 cursor-pointer accent-primary"
          />
        );
      },
      enableSorting: false,
      enableHiding: false,
      maxSize: 56,
    },
    {
      id: "type",
      accessorKey: "type",
      header: ({ column }) => <ATableColumnHeader column={column} label={t("table.type")} />,
      enableColumnFilter: false,
      enableHiding: false,
      cell: ({ row }) => {
        const type = row.original?.type;
        if (!type) return EMPTY_DATA;
        return getSurveillanceTermMonitoringPeriod(t, type);
      },
    },
    {
      id: "period",
      accessorKey: "startDate",
      header: ({ column }) => <ATableColumnHeader column={column} label={t("table.period")} />,
      enableColumnFilter: false,
      enableHiding: false,
      cell: ({ row }) => {
        const startDateStr = row.original.startDate;
        const endDateStr = row.original.endDate;
        const monitoringPeriodType = row.original?.type;
        const period = formatSurveillanceTermMonitoringPeriod(startDateStr, endDateStr, t);

        if (monitoringPeriodType === SurveillanceTermPeriod.SPECIAL) {
          return `${t("table.yearBefore")}${year}${t("table.yearAfter")}${period}`;
        }
        return period;
      },
    },
    {
      id: "actions",
      accessorKey: "actions",
      header: () => null,
      enableColumnFilter: false,
      enableHiding: false,
      maxSize: 64,
      cell: ({ row }) => {
        return (
          <div className="flex items-center justify-end">
            <AButton
              variant="ghost"
              size="icon-sm"
              onClick={(event) => {
                event.stopPropagation();
                setRowAction({ row, variant: "delete" });
              }}
            >
              <Trash2Icon className="size-5 text-red-500" />
            </AButton>
          </div>
        );
      },
    },
  ];
};
