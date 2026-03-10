import React from "react";
import { useTranslation } from "react-i18next";

import type { ControlMonitoringRow } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";

import { ATable, ATableColumnHeader } from "@/components/atoms/a-table";
import { Body2, H6 } from "@/components/atoms/a-typography";
import { useTable } from "@/hooks/use-table";
import { EMPTY_DATA } from "@/lib/constants";

interface OPointControlDetailMonitoringProps {
  data: ControlMonitoringRow[];
  totalCount?: number;
  currentCount?: number;
}

/**
 * Description: Section 2 — Monitoring Control Information table (監視制御情報).
 * Displays a table with time range and limit values using ATable pattern,
 * or an empty state message when no data is available.
 * @param {OPointControlDetailMonitoringProps} props - Component props containing monitoring data and counts.
 * @returns {JSX.Element} - The rendered monitoring control information table.
 */
export const OPointControlDetailMonitoring = ({
  data,
  totalCount = 0,
  currentCount = 0,
}: OPointControlDetailMonitoringProps) => {
  const { t } = useTranslation("control-detail");

  const hasData = data.length > 0;

  const columns = React.useMemo<ColumnDef<ControlMonitoringRow>[]>(
    () => [
      {
        accessorKey: "timeRange",
        minSize: 160,
        header: ({ column }) => <ATableColumnHeader column={column} label={t("monitoring.time")} />,
        cell: ({ row }) => (
          <Body2 className="text-foreground">
            {row.original.timeStart + " - " + row.original.timeEnd || EMPTY_DATA}
          </Body2>
        ),
        enableColumnFilter: false,
        enableHiding: false,
      },
      {
        accessorKey: "alertValue1",
        minSize: 100,
        header: ({ column }) => (
          <ATableColumnHeader column={column} label={t("monitoring.upperOccurrence")} />
        ),
        cell: ({ row }) => (
          <Body2 className="text-foreground">{row.original.alertValue1 || EMPTY_DATA}</Body2>
        ),
        enableColumnFilter: false,
        enableHiding: false,
      },
      {
        accessorKey: "alertRestorationValue1",
        minSize: 100,
        header: ({ column }) => (
          <ATableColumnHeader column={column} label={t("monitoring.upperRecovery")} />
        ),
        cell: ({ row }) => (
          <Body2 className="text-foreground">
            {row.original.alertRestorationValue1 || EMPTY_DATA}
          </Body2>
        ),
        enableColumnFilter: false,
        enableHiding: false,
      },
      {
        accessorKey: "alertValue2",
        minSize: 100,
        header: ({ column }) => (
          <ATableColumnHeader column={column} label={t("monitoring.lowerOccurrence")} />
        ),
        cell: ({ row }) => (
          <Body2 className="text-foreground">{row.original.alertValue2 || EMPTY_DATA}</Body2>
        ),
        enableColumnFilter: false,
        enableHiding: false,
      },
      {
        accessorKey: "alertRestorationValue2",
        minSize: 100,
        header: ({ column }) => (
          <ATableColumnHeader column={column} label={t("monitoring.lowerRecovery")} />
        ),
        cell: ({ row }) => (
          <Body2 className="text-foreground">
            {row.original.alertRestorationValue2 || EMPTY_DATA}
          </Body2>
        ),
        enableColumnFilter: false,
        enableHiding: false,
      },
    ],
    [t],
  );

  const { table } = useTable<ControlMonitoringRow>({
    data,
    columns,
    pageCount: 1,
    // getRowId: (row) => row.id,
    shallow: false,
    clearOnDefault: true,
    defaultColumn: {
      minSize: 60,
      maxSize: 800,
    },
  });

  return (
    <div className="flex flex-1 flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <H6 className="text-slate-900">{t("monitoring.title")}</H6>
        {hasData && (
          <H6 className="text-slate-900">
            {currentCount}/{totalCount}
          </H6>
        )}
      </div>

      {hasData ? (
        <ATable table={table} withPagination={false} />
      ) : (
        <div className="flex flex-1 items-center justify-center rounded-2xl bg-white p-8">
          <Body2 className="text-secondary-foreground">{t("monitoring.empty")}</Body2>
        </div>
      )}
    </div>
  );
};
