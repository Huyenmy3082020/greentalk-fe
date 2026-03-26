import { Trash2Icon } from "lucide-react";

import {
  formatSurveillanceTermMonitoringPeriod,
  getSurveillanceTermMonitoringPeriod,
} from "./o-surveillance-term.helper";

import type { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";

import { AButton } from "@/components/atoms/a-button";
import { aRadioItemVariants } from "@/components/atoms/a-radio";
import { ATableColumnHeader, type ATableRowAction } from "@/components/atoms/a-table";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { EMPTY_DATA } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { type MonitoringPeriod } from "@/types";

interface Props {
  t: TFunction;
  year: number;
  setRowAction: (rowsAction: ATableRowAction<MonitoringPeriod>) => void;
}
export const getOSurveillanceTermMonitoringColumns = ({
  t,
  year,
  setRowAction,
}: Props): ColumnDef<MonitoringPeriod>[] => {
  return [
    {
      id: "select",
      header: () => null,
      cell: ({ row, table }) => {
        const meta = table.options.meta;
        const periodId = row.original.periodId;
        const isChecked = meta?.selectRow?.periodId === periodId;

        return (
          <RadioGroup
            value={isChecked ? periodId : ""}
            onValueChange={() => meta?.onSelectRow?.(row.original)}
          >
            <RadioGroupItem
              value={periodId}
              id={`radio-${periodId}`}
              className={cn(aRadioItemVariants())}
            />
          </RadioGroup>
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
        return formatSurveillanceTermMonitoringPeriod(
          startDateStr,
          endDateStr,
          monitoringPeriodType,
          year,
        );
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
