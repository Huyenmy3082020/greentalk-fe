import { useQueryClient } from "@tanstack/react-query";
import { PlusIcon } from "lucide-react";
import * as React from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

import type { ATableRowAction } from "@/components/atoms/a-table";
import type { PointInfo, PointInfoListRequest } from "@/types";
import type { Table } from "@tanstack/react-table";

import { AButton, AButtonDeleteRows, AButtonFilter } from "@/components/atoms/a-button";
import { MInputSearch } from "@/components/molecules/m-input-search";
import { QUERY_KEYS, ROUTES } from "@/lib/configs";

interface Props {
  table: Table<PointInfo>;
  openFilter: boolean;
  filter: PointInfoListRequest;
  onFilter: (filter: PointInfoListRequest) => void;
  onOpenFilter: React.Dispatch<React.SetStateAction<boolean>>;
  onRowsAction: (action: ATableRowAction<PointInfo>) => void;
}

export const OPointInfoToolbarActions = ({
  table,
  filter,
  openFilter,
  onOpenFilter,
  onFilter,
  onRowsAction,
}: Props) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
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
   * Handle filter point info list
   * @description If the value is empty, refetch the point info list
   * @param value - The value of the search input
   */
  const handleFilter = async (value: string) => {
    setIsFetchingPointInfoList(true);

    onFilter({ ...filter, keyword: value });

    if (value?.trim()?.length === 0) {
      await queryClient.refetchQueries({
        queryKey: QUERY_KEYS.POINT_INFO.GET_LIST({ ...filter, keyword: "" }),
      });
    }
    setIsFetchingPointInfoList(false);
  };

  return (
    <div className="flex flex-1 flex-wrap items-center justify-between p-1 gap-4">
      <MInputSearch
        placeholder={t("pointName")}
        value={filter.keyword}
        onSearch={(value) => handleFilter(value as string)}
        className="w-40 lg:w-56"
        maxLength={20}
        disabled={isFetchingPointInfoList}
        isLoading={isFetchingPointInfoList}
      />
      <div className="flex items-center gap-2">
        {/* Delete Button - Only show when items are selected */}

        <AButtonDeleteRows
          selectedRows={selectedRows.length}
          onDelete={handleToggleDeleteDialog}
          disabled={selectedRows.length === 0}
          onClearSelectedRows={() => table.toggleAllRowsSelected(false)}
        />

        {/* Filter Button */}
        <AButtonFilter open={openFilter} onClick={() => onOpenFilter(!openFilter)} />

        {/* Add New Button */}
        <AButton iconLeft={<PlusIcon />} onClick={handleNavigateCreatePage}>
          {t("newRegistration")}
        </AButton>
      </div>
    </div>
  );
};
