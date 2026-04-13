import React from "react";
import { useTranslation } from "react-i18next";

import { getDemandDataReportColumns } from "./o-demand-data-report-columns";

import type { DemandDataPoint } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";

import { ATable } from "@/components/atoms/a-table";
import { useTable } from "@/hooks";

interface ODemandDataReportTableProps {
  data: DemandDataPoint[];
  isLoading: boolean;
  onRowSelectionChange?: (selectedIds: string[]) => void;
}

/**
 * Selectable data table for demand data report points.
 * @param data - Array of demand data points
 * @param isLoading - Loading state
 * @param onRowSelectionChange - Callback when row selection changes
 */
export const ODemandDataReportTable = ({
  data,
  isLoading,
  onRowSelectionChange,
}: ODemandDataReportTableProps) => {
  const { t } = useTranslation("demand-data-report");
  const { t: tAccount } = useTranslation("account");

  const columns = React.useMemo<ColumnDef<DemandDataPoint>[]>(
    () => getDemandDataReportColumns({ t, tAccount }),
    [t, tAccount],
  );
  const { table } = useTable<DemandDataPoint>({
    data,
    columns,
    pageCount: 1,
    getRowId: (row) => row.pointId,
    shallow: false,
    clearOnDefault: true,
    defaultColumn: {
      minSize: 60,
      maxSize: 800,
    },
  });

  const rowSelection = table.getState().rowSelection;

  const dataKey = React.useMemo(() => data.map((d) => d.pointId).join(","), [data]);

  React.useEffect(() => {
    const selectedRows = table.getFilteredSelectedRowModel().rows;
    const selectedIds = selectedRows.map((row) => row.original.pointId);
    onRowSelectionChange?.(selectedIds);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rowSelection, onRowSelectionChange, dataKey]);

  return (
    <ATable
      classNames={{
        wrapper: "**:data-[slot=table-container]:max-h-[500px]",
      }}
      table={table}
      withPagination={false}
      isLoading={isLoading}
      noDataText={tAccount("pointSelection.noPoints")}
    />
  );
};
