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

import { ATable, type ATableRowAction } from "@/components/atoms/a-table";
import { useTable } from "@/hooks";
import { QUERY_KEYS } from "@/lib/configs";
import { pointInfoService } from "@/services/api";

interface OPointInfoTableProps {
  data: PointInfo[];
  isLoading: boolean;
  queryParams: PointInfoListRequest;
  setQueryParams: (queryParams: PointInfoListRequest) => void;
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
  const [rowsAction, setRowsAction] = React.useState<ATableRowAction<PointInfo> | null>(null);

  const [filter, setFilter] = React.useState<PointInfoListRequest>(queryParams);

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

  const handleChangeFilter = <K extends keyof PointInfoListRequest>(
    key: K,
    value: PointInfoListRequest[K],
  ) => {
    setFilter({
      ...filter,
      [key]: value,
    });
  };

  /**
   * Sync filter state to URL (nuqs) when user clicks Apply.
   * @param data - Filter values chosen in the filter UI.
   */
  const handleSearch = (data: PointInfoListRequest) => {
    setQueryParams({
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
    const defaultFilter: PointInfoListRequest = {
      ...initSearchParams,
      keyword: filter.keyword,
    };
    setQueryParams(defaultFilter);
    setFilter(defaultFilter);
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

  React.useEffect(() => {
    setFilter(queryParams);
  }, [queryParams]);

  return (
    <>
      <ATable table={table} isLoading={isLoading}>
        <OPointInfoToolbarActions
          filter={filter as PointInfoListRequest}
          table={table}
          openFilter={openFilter}
          onOpenFilter={(open) => setOpenFilter(open)}
          onSearch={handleSearch}
          onRowsAction={setRowsAction}
        />
        <OPointInfoFilter
          filter={filter as PointInfoListRequest}
          onFilter={handleChangeFilter}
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
