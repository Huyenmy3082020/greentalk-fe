"use client";

import { useQueryClient } from "@tanstack/react-query";
import * as React from "react";
import { useTranslation } from "react-i18next";

import { ODeleteSurveillanceDialog } from "./o-delete-surveillance-dialog";
import { getOSurveillanceInfoTableColumn } from "./o-surveillance-info-columns";
import { OSurveillanceInfoFilter } from "./o-surveillance-info-filter";
import { OSurveillanceInfoToolbarActions } from "./o-surveillance-info-toolbar-actions";
import { initSearchParams } from "./o-surveillance-info.helper";

import type { SurveillanceInfo, SurveillanceInfoListRequest } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";
import type { UseQueryStatesKeysMap, UseQueryStatesReturn } from "nuqs";

import { ATable, type ATableRowAction } from "@/components/atoms/a-table";
import { useTable } from "@/hooks";
import { QUERY_KEYS } from "@/lib/configs";
import { surveillanceInfoService } from "@/services/api";

interface OSurveillanceInfoTableProps {
  data: SurveillanceInfo[];
  isLoading: boolean;
  queryParams: SurveillanceInfoListRequest;
  setQueryParams: UseQueryStatesReturn<UseQueryStatesKeysMap<SurveillanceInfoListRequest>>[1];
}

export const OSurveillanceInfoTable = ({
  data,
  isLoading,
  queryParams,
  setQueryParams,
}: OSurveillanceInfoTableProps) => {
  const queryClient = useQueryClient();
  const { t } = useTranslation("surveillance-info");

  const [openFilter, setOpenFilter] = React.useState<boolean>(false);
  const [rowsAction, setRowsAction] = React.useState<ATableRowAction<SurveillanceInfo> | null>(
    null,
  );

  const handlePrefetchDetail = React.useCallback(
    (pointId: number) => {
      queryClient.prefetchQuery({
        queryKey: QUERY_KEYS.SURVEILLANCE_INFO.GET_DETAIL(pointId),
        queryFn: () => surveillanceInfoService.getSurveillanceInfoDetail(pointId),
      });
    },
    [queryClient],
  );

  const columns = React.useMemo<ColumnDef<SurveillanceInfo>[]>(
    () =>
      getOSurveillanceInfoTableColumn({ t, setRowsAction, onPrefetchDetail: handlePrefetchDetail }),
    [t, handlePrefetchDetail],
  );

  const handleSetFilter = React.useCallback(
    (nextFilter: SurveillanceInfoListRequest) => {
      void setQueryParams(nextFilter);
    },
    [setQueryParams],
  );

  const handleResetFilter = () => {
    const defaultFilter: SurveillanceInfoListRequest = {
      ...initSearchParams,
      keyword: queryParams.keyword,
    };
    handleSetFilter(defaultFilter);
  };

  const { table } = useTable<SurveillanceInfo>({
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
        <OSurveillanceInfoToolbarActions
          filter={queryParams}
          table={table}
          openFilter={openFilter}
          onOpenFilter={setOpenFilter}
          onRowsAction={setRowsAction}
          setFilter={handleSetFilter}
        />

        <OSurveillanceInfoFilter
          filter={queryParams}
          onReset={handleResetFilter}
          open={openFilter}
          setFilter={handleSetFilter}
          onOpenChange={setOpenFilter}
        />
      </ATable>

      <ODeleteSurveillanceDialog
        open={rowsAction?.variant === "delete"}
        points={rowsAction?.rows.map((row) => row.original) ?? []}
        onSuccess={() => table.toggleAllRowsSelected(false)}
        onOpenChange={() => setRowsAction(null)}
      />
    </>
  );
};
