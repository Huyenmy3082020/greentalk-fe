import React from "react";
import { useTranslation } from "react-i18next";

import type { ControlMonitoringRow, ControlMonitoringSetting } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";

import { ALoading } from "@/components/atoms/a-loading";
import { ATable, ATableColumnHeader } from "@/components/atoms/a-table";
import { Body2, H6 } from "@/components/atoms/a-typography";
import { useTable } from "@/hooks/use-table";
import { EMPTY_DATA } from "@/lib/constants";

/**
 * Description: Maps header keys (col2-col5) to their corresponding data accessor keys.
 */
const HEADER_ACCESSOR_MAP: Record<string, keyof ControlMonitoringRow> = {
  col2: "alertValue1",
  col3: "alertRestorationValue1",
  col4: "alertValue2",
  col5: "alertRestorationValue2",
};

interface OPointControlDetailMonitoringProps {
  data: ControlMonitoringSetting[];
  isLoading: boolean;
}

/**
 * Description: Section 2 — Monitoring Control Information table (監視制御情報).
 * Renders dynamic columns based on the header object from backend.
 * Only columns with non-null header values are displayed.
 * @param {OPointControlDetailMonitoringProps} props - Component props containing monitoring data and counts.
 * @returns {JSX.Element} - The rendered monitoring control information table.
 */
export const OPointControlDetailMonitoring = ({
  data,
  isLoading,
}: OPointControlDetailMonitoringProps) => {
  const { t } = useTranslation("control-detail");

  const currentDate = React.useMemo(() => {
    const today = new Date();
    return `${String(today.getMonth() + 1).padStart(2, "0")}/${String(today.getDate()).padStart(2, "0")}`;
  }, []);

  const hasData = data.length > 0;
  const dataHeader = hasData ? data[0].header : null;
  const dataRows = hasData ? data[0].surveillanceList : [];

  const columns = React.useMemo<ColumnDef<ControlMonitoringRow>[]>(() => {
    const result: ColumnDef<ControlMonitoringRow>[] = [];

    if (dataHeader?.col1) {
      result.push({
        accessorKey: "timeRange",
        minSize: 160,
        header: ({ column }) => <ATableColumnHeader column={column} label={dataHeader.col1} />,
        cell: ({ row }) => (
          <Body2 className="text-foreground">
            {row.original.timeStart && row.original.timeEnd
              ? `${row.original.timeStart} - ${row.original.timeEnd}`
              : EMPTY_DATA}
          </Body2>
        ),
        enableColumnFilter: false,
        enableHiding: false,
      });
    }

    for (const [colKey, accessorKey] of Object.entries(HEADER_ACCESSOR_MAP)) {
      const headerLabel = dataHeader?.[colKey as keyof typeof dataHeader];
      if (!headerLabel) continue;

      result.push({
        accessorKey,
        minSize: 100,
        header: ({ column }) => <ATableColumnHeader column={column} label={headerLabel} />,
        cell: ({ row }) => (
          <Body2 className="text-foreground">{row.original[accessorKey] || EMPTY_DATA}</Body2>
        ),
        enableColumnFilter: false,
        enableHiding: false,
      });
    }

    return result;
  }, [dataHeader]);

  const { table } = useTable<ControlMonitoringRow>({
    data: dataRows,
    columns,
    pageCount: 1,
    shallow: false,
    clearOnDefault: true,
    defaultColumn: {
      minSize: 60,
      maxSize: 800,
    },
  });

  return (
    <div className="flex flex-1 flex-col gap-2 max-h-[250px] h-full min-h-0">
      <div className="flex items-center justify-between gap-2 shrink-0">
        <H6 className="text-slate-900">{t("monitoring.title")}</H6>
        <H6 className="text-slate-900">{currentDate}</H6>
      </div>

      {hasData ? (
        <ATable
          table={table}
          withPagination={false}
          isLoading={isLoading}
          classNames={{ container: "min-h-0 3xl:min-h-0 flex-1" }}
        />
      ) : isLoading ? (
        <div className="flex items-center justify-center" style={{ height: 250 }}>
          <ALoading className="size-8" />
        </div>
      ) : (
        <div className="flex flex-1 items-center justify-center rounded-2xl bg-white p-8">
          <Body2 className="text-secondary-foreground">{t("monitoring.empty")}</Body2>
        </div>
      )}
    </div>
  );
};
