import { PlusIcon } from "lucide-react";
import * as React from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

import type { ATableRowAction } from "@/components/atoms/a-table";
import type { PointInfo, PointInfoListRequest } from "@/types";
import type { Table } from "@tanstack/react-table";

import { AButton, AButtonDeleteRows, AButtonFilter } from "@/components/atoms/a-button";
import { MInputSearch } from "@/components/molecules/m-input-search";
import { ROUTES } from "@/lib/configs";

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
  const { t } = useTranslation("point-info");

  const selectedRows = table.getFilteredSelectedRowModel().rows;

  const handleToggleDeleteDialog = () => {
    onRowsAction({ rows: selectedRows, variant: "delete" });
  };

  const handleNavigateCreatePage = () => {
    navigate(ROUTES.DASHBOARD.UTILITY.POINT_INFO_EDIT);
  };

  const handleFilter = (value: string) => {
    onFilter({ ...filter, keyword: value });
  };

  return (
    <div className="flex flex-1 flex-wrap items-center justify-between p-1 gap-4">
      <MInputSearch
        placeholder={t("pointName")}
        value={filter.keyword}
        onSearch={(value) => handleFilter(value as string)}
        className="w-40 lg:w-56"
        maxLength={20}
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
