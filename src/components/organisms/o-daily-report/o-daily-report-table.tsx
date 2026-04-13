import React from "react";
import { useTranslation } from "react-i18next";

import { getODailyReportTableColumn } from "./o-daily-report-column";
import { ODailyReportExport } from "./o-daily-report-export";
import { ODailyReportFilter } from "./o-daily-report-filter";

import type { DailyReportQueryParams, DailyReportListPage } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";
import type { UseQueryStatesKeysMap, UseQueryStatesReturn } from "nuqs";

import { ATable } from "@/components/atoms/a-table";
import { useTable } from "@/hooks/use-table";

type ODailyReportTableProps = {
  isLoading: boolean;
  filter: UseQueryStatesReturn<UseQueryStatesKeysMap<DailyReportQueryParams>>[0];
  setFilter: UseQueryStatesReturn<UseQueryStatesKeysMap<DailyReportQueryParams>>[1];
  data: DailyReportListPage[];
};

export const ODailyReportTable = ({
  filter,
  setFilter,
  isLoading,
  data,
}: ODailyReportTableProps) => {
  const { t } = useTranslation("daily-report");
  // Get columns

  const columns = React.useMemo<ColumnDef<DailyReportListPage>[]>(
    () =>
      getODailyReportTableColumn({
        t,
      }),
    [t],
  );

  const { table } = useTable<DailyReportListPage>({
    data: data,
    columns,
    pageCount: 1,
    getRowId: (row) => String(row.pointName) + String(row.pointId),
    shallow: false,
    clearOnDefault: true,
    defaultColumn: {
      minSize: 60,
      maxSize: 800,
    },
  });

  const selectedRows = table.getSelectedRowModel().rows.map((row) => row.original);
  return (
    <div className="flex flex-col">
      <ATable
        classNames={{
          wrapper: "**:data-[slot=table-container]:max-h-[500px]",
        }}
        table={table}
        withPagination={false}
        isLoading={isLoading}
        noDataText={t("noDataTable")}
      >
        <ODailyReportFilter filter={filter} setFilter={setFilter} isLoading={isLoading} />
      </ATable>
      <ODailyReportExport selectedRows={selectedRows} />
    </div>
  );
};
