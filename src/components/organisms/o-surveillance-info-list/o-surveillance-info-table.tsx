"use client";

import { useQueryClient } from "@tanstack/react-query";
import * as React from "react";
import { useTranslation } from "react-i18next";

import { ODeleteSurveillanceDialog } from "./o-delete-surveillance-dialog";
import { getOSurveillanceInfoTableColumn } from "./o-surveillance-info-columns";
import { OSurveillanceInfoFilter } from "./o-surveillance-info-filter";
import { OSurveillanceInfoToolbarActions } from "./o-surveillance-info-toolbar-actions";
import { initSearchParams } from "./o-surveillance-info.helper";

import type { SurveillanceInfo, SurveillanceInfoListParams } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";
import type { UseQueryStatesKeysMap, UseQueryStatesReturn } from "nuqs";

import { ATable, type ATableRowAction } from "@/components/atoms/a-table";
import { useTable } from "@/hooks";
import { QUERY_KEYS } from "@/lib/configs";
import { surveillanceInfoService } from "@/services/api";

interface OSurveillanceInfoTableProps {
  data: SurveillanceInfo[];
  isLoading: boolean;
  queryParams: SurveillanceInfoListParams;
  setQueryParams: UseQueryStatesReturn<UseQueryStatesKeysMap<SurveillanceInfoListParams>>[1];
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
  const [rowAction, setRowAction] = React.useState<ATableRowAction<SurveillanceInfo> | null>(null);

  const handlePrefetchDetail = React.useCallback(
    (surveillanceId: string) => {
      queryClient.prefetchQuery({
        queryKey: QUERY_KEYS.SURVEILLANCE_INFO.GET_DETAIL(surveillanceId),
        queryFn: () => surveillanceInfoService.getSurveillanceInfoDetail(surveillanceId),
      });
    },
    [queryClient],
  );

  const columns = React.useMemo<ColumnDef<SurveillanceInfo>[]>(
    () =>
      getOSurveillanceInfoTableColumn({ t, setRowAction, onPrefetchDetail: handlePrefetchDetail }),
    [t, handlePrefetchDetail],
  );

  const handleSetFilter = React.useCallback(
    (nextFilter: SurveillanceInfoListParams) => {
      void setQueryParams(nextFilter);
    },
    [setQueryParams],
  );

  const handleResetFilter = () => {
    const defaultFilter: SurveillanceInfoListParams = {
      ...initSearchParams,
      keyword: queryParams.keyword,
    };
    handleSetFilter(defaultFilter);
  };

  const { table } = useTable<SurveillanceInfo>({
    data,
    columns,
    pageCount: 1,
    getRowId: (row, index) => String(row.id ?? `${row.name}-${index}`),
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
        open={rowAction?.variant === "delete"}
        surveillance={rowAction?.row.original}
        onOpenChange={() => setRowAction(null)}
      />
    </>
  );
};
