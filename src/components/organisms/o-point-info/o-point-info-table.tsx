"use client";

import { useQueryClient } from "@tanstack/react-query";
import * as React from "react";
import { useTranslation } from "react-i18next";

import { ODeletePointDialog } from "./o-delete-point-dialog";
import { getOPointInfoTableColumn } from "./o-point-info-columns";
import { OPointInfoFilter } from "./o-point-info-filter";
import { OPointInfoToolbarActions } from "./o-point-info-toolbar-actions";

import type { PointInfo, PointInfoListRequest } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";

import { ATable, type ATableRowAction } from "@/components/atoms/a-table";
import { useTable } from "@/hooks";
import { QUERY_KEYS } from "@/lib/configs/query-keys";
import { pointInfoService } from "@/services/api";

interface OPointInfoTableProps {
  data: PointInfo[];
  isLoading: boolean;
  filter: PointInfoListRequest;
  setFilter: (filter: PointInfoListRequest) => void;
}
export const OPointInfoTable = ({ data, isLoading, filter, setFilter }: OPointInfoTableProps) => {
  const queryClient = useQueryClient();
  const { t } = useTranslation("point-info");

  const [openFilter, setOpenFilter] = React.useState<boolean>(false);
  const [rowsAction, setRowsAction] = React.useState<ATableRowAction<PointInfo> | null>(null);

  const handlePrefetchDetail = React.useCallback(
    (pointId: string) => {
      queryClient.prefetchQuery({
        queryKey: QUERY_KEYS.POINT_INFO.GET_DETAIL(pointId),
        queryFn: () => pointInfoService.getPointInfoDetail(pointId),
      });
    },
    [queryClient],
  );

  const columns = React.useMemo<ColumnDef<PointInfo>[]>(
    () => getOPointInfoTableColumn({ t, setRowsAction, onPrefetchDetail: handlePrefetchDetail }),
    [t, handlePrefetchDetail],
  );

  /**
   * Sync filter state to URL (nuqs) when user clicks Apply.
   * @param data - Filter values chosen in the filter UI.
   */
  const handleFilter = (data: PointInfoListRequest) => {
    setFilter({
      keyword: data.keyword,
      group: data.group,
      typeList: data.typeList,
      unitIds: data.unitIds,
    });
  };

  /**
   * Reset filter params in URL back to defaults.
   * @param _unused - No params.
   */
  const handleResetFilter = () => {
    setFilter({
      ...filter,
      group: "",
      typeList: [],
      unitIds: [],
    });
  };

  const { table } = useTable<PointInfo>({
    data,
    columns,
    pageCount: 1,
    getRowId: (row, index) => String(row.pointId ?? `${row.pointName}-${index}`),
    shallow: false,
    clearOnDefault: true,
    enableRowSelection: true,
  });

  return (
    <>
      <ATable table={table} isLoading={isLoading}>
        <OPointInfoToolbarActions
          filter={filter as PointInfoListRequest}
          table={table}
          openFilter={openFilter}
          onOpenFilter={(open) => setOpenFilter(open)}
          onFilter={handleFilter}
          onRowsAction={setRowsAction}
        />
        <OPointInfoFilter
          filter={filter as PointInfoListRequest}
          onFilter={handleFilter}
          onRest={handleResetFilter}
          open={openFilter}
          onOpenChange={setOpenFilter}
        />
      </ATable>
      {/* Delete Confirmation Dialog */}
      <ODeletePointDialog
        open={rowsAction?.variant === "delete"}
        points={rowsAction?.rows.map((row) => row?.original) ?? []}
        onSuccess={() => table.toggleAllRowsSelected(false)}
        onOpenChange={() => setRowsAction(null)}
      />
    </>
  );
};
