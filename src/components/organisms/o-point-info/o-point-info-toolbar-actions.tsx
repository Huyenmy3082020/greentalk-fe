import * as React from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

import type { ATableRowsAction } from "@/components/atoms/a-table";
import type { PointInfo, PointInfoListRequest } from "@/types";
import type { Table } from "@tanstack/react-table";

import { AButtonDeleteRows, AButtonFilter, AButtonCreate } from "@/components/atoms/a-button";
import { MInputSearch } from "@/components/molecules/m-input-search";
import { QUERY_KEYS, ROUTES } from "@/lib/configs";
import { queryClient } from "@/providers/query-client";

interface Props {
  table: Table<PointInfo>;
  openFilter: boolean;
  filter: PointInfoListRequest;
  onOpenFilter: React.Dispatch<React.SetStateAction<boolean>>;
  onRowsAction: (action: ATableRowsAction<PointInfo>) => void;
  setFilter: (filter: PointInfoListRequest) => void;
}

export const OPointInfoToolbarActions = ({
  table,
  filter,
  openFilter,
  onOpenFilter,
  onRowsAction,
  setFilter,
}: Props) => {
  const navigate = useNavigate();
  const [isFetchingPointInfoList, setIsFetchingPointInfoList] = React.useState(false);
  const { t } = useTranslation("point-info");

  const selectedRows = table.getFilteredSelectedRowModel().rows;

  const handleToggleDeleteDialog = () => {
    onRowsAction({ rows: selectedRows, variant: "delete" });
  };

  const handleNavigateCreatePage = () => {
    navigate(ROUTES.DASHBOARD.UTILITY.POINT_INFO_EDIT);
  };

  /**
   * Handle search point info list
   * @description If the value is empty, refetch the point info list
   * @param value - The value of the search input
   */
  const handleSearch = async (value?: string | number | readonly string[]) => {
    const keyword = String(value ?? "").trim();

    setIsFetchingPointInfoList(true);

    const nextFilter = {
      ...filter,
      keyword,
    };
    if (!keyword.trim()) {
      await queryClient.refetchQueries({
        queryKey: QUERY_KEYS.POINT_INFO.GET_LIST(nextFilter),
        exact: false,
      });
    }

    setFilter(nextFilter);

    setIsFetchingPointInfoList(false);
  };

  return (
    <div className="flex flex-1 flex-wrap items-center justify-between p-1 gap-4">
      <MInputSearch
        placeholder={t("pointName")}
        value={filter.keyword}
        onSearch={(value) => handleSearch(value as string)}
        className="w-40 lg:w-56"
        maxLength={20}
        disabled={isFetchingPointInfoList}
        isLoading={isFetchingPointInfoList}
      />
      <div className="flex items-center gap-2">
        <AButtonDeleteRows
          selectedRows={selectedRows.length}
          onDelete={handleToggleDeleteDialog}
          disabled={selectedRows.length === 0}
          onClearSelectedRows={() => table.toggleAllRowsSelected(false)}
        />

        <AButtonFilter open={openFilter} onClick={() => onOpenFilter(!openFilter)} />

        <AButtonCreate onClick={handleNavigateCreatePage} />
      </div>
    </div>
  );
};
