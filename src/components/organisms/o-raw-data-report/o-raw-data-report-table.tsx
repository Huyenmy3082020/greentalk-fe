import React from "react";
import { useTranslation } from "react-i18next";

import { getORawDataReportTableColumn } from "./o-raw-data-report-column";
import { ORawDataReportExport } from "./o-raw-data-report-export";
import { ORawDataReportFilter } from "./o-raw-data-report-filter";

import type { RawDataReportListPage, RawDataReportQueryParams } from "@/types/raw-report.type";
import type { ColumnDef } from "@tanstack/react-table";
import type { UseQueryStatesKeysMap, UseQueryStatesReturn } from "nuqs";

import { ATable } from "@/components/atoms/a-table";
import { useTable } from "@/hooks/use-table";

type ORawDataReportTableProps = {
  isLoading: boolean;
  filter: UseQueryStatesReturn<UseQueryStatesKeysMap<RawDataReportQueryParams>>[0];
  setFilter: UseQueryStatesReturn<UseQueryStatesKeysMap<RawDataReportQueryParams>>[1];
  data: RawDataReportListPage[];
};

export const ORawDataReportTable = ({
  isLoading,
  filter,
  setFilter,
  data,
}: ORawDataReportTableProps) => {
  const { t } = useTranslation("raw-data-report");
  const columns = React.useMemo<ColumnDef<RawDataReportListPage>[]>(
    () => getORawDataReportTableColumn({ t }),
    [t],
  );
  const { table } = useTable<RawDataReportListPage>({
    data: data,
    columns,
    pageCount: 1,
    getRowId: (row) => String(row.pointId),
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
        <ORawDataReportFilter filter={filter} setFilter={setFilter} isLoading={isLoading} />
      </ATable>
      <ORawDataReportExport selectedRows={selectedRows} data={data} />
    </div>
  );
};
