"use client";

import { useQueryClient } from "@tanstack/react-query";
import * as React from "react";
import { useTranslation } from "react-i18next";

import { ODeletePointDialog } from "./o-delete-point-dialog";
import { getOPointInfoTableColumn } from "./o-point-info-columns";
import { OPointInfoFilter } from "./o-point-info-filter";
import { OPointInfoToolbarActions } from "./o-point-info-toolbar-actions";
import { initSearchParams } from "./o-point-info.helper";

import type { PointInfo, PointInfoListRequest } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";
import type { UseQueryStatesKeysMap, UseQueryStatesReturn } from "nuqs";

import { ATable, type ATableRowsAction } from "@/components/atoms/a-table";
import { useTable } from "@/hooks";
import { QUERY_KEYS } from "@/lib/configs";
import { pointInfoService } from "@/services/api";

interface OPointInfoTableProps {
  data: PointInfo[];
  isLoading: boolean;
  queryParams: PointInfoListRequest;
  setQueryParams: UseQueryStatesReturn<UseQueryStatesKeysMap<PointInfoListRequest>>[1];
}
export const OPointInfoTable = ({
  data,
  isLoading,
  queryParams,
  setQueryParams,
}: OPointInfoTableProps) => {
  const queryClient = useQueryClient();
  const { t } = useTranslation("point-info");

  const [openFilter, setOpenFilter] = React.useState<boolean>(false);
  const [rowsAction, setRowsAction] = React.useState<ATableRowsAction<PointInfo> | null>(null);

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

  const { table } = useTable<PointInfo>({
    data,
    columns,
    pageCount: 1,
    getRowId: (row, index) => String(row.pointId ?? `${row.pointName}-${index}`),
    shallow: false,
    clearOnDefault: true,
    enableRowSelection: true,
  });
  /**
   * Reset filter params in URL back to defaults.
   * @param _unused - No params.
   */
  const handleResetFilter = () => {
    const defaultFilter: PointInfoListRequest = {
      ...initSearchParams,
      keyword: queryParams.keyword,
    };
    setQueryParams(defaultFilter);
    table.resetRowSelection();
  };

  return (
    <>
      <ATable
        table={table}
        isLoading={isLoading}
        withPagination={false}
        noDataText={t("tableNoData")}
      >
        <OPointInfoToolbarActions
          filter={queryParams as PointInfoListRequest}
          table={table}
          openFilter={openFilter}
          onOpenFilter={(open) => setOpenFilter(open)}
          onRowsAction={setRowsAction}
          setFilter={setQueryParams}
        />
        <OPointInfoFilter
          filter={queryParams as PointInfoListRequest}
          onRest={handleResetFilter}
          open={openFilter}
          setFilter={setQueryParams}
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
