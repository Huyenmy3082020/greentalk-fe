import { PlusIcon } from "lucide-react";
import * as React from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

import { ODeletePointDialog } from "./o-delete-point-dialog";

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
  setOpenFilter: React.Dispatch<React.SetStateAction<boolean>>;
}

export const OPointInfoToolbarActions = ({
  table,
  filter,
  openFilter,
  setOpenFilter,
  onFilter,
}: Props) => {
  const navigate = useNavigate();
  const { t } = useTranslation("point-info");
  const [openDelete, setOpenDelete] = React.useState(false);

  const selectedRows = table.getFilteredSelectedRowModel().rows.length;

  const selectedPoint = table.getFilteredSelectedRowModel().rows.map((row) => row.original);

  const handleToggleDeleteDialog = (open: boolean) => {
    setOpenDelete(open);
  };

  const handleToggleFilter = () => {
    setOpenFilter((prev) => !prev);
  };

  const handleNavigateCreatePage = () => {
    navigate(ROUTES.DASHBOARD.UTILITY.POINT_INFO_EDIT);
  };

  const handleFilter = (value: string) => {
    onFilter({ ...filter, pointName: value });
  };

  return (
    <div className="flex flex-1 flex-wrap items-center justify-between p-1">
      <MInputSearch
        placeholder={t("pointName")}
        value={filter.pointName}
        onSearch={(value) => handleFilter(value as string)}
        className="w-40 lg:w-56"
      />
      <div className="flex items-center gap-2">
        {/* Delete Button - Only show when items are selected */}
        {selectedRows > 0 && (
          <AButtonDeleteRows
            selectedRows={selectedRows}
            onClick={() => handleToggleDeleteDialog(true)}
          />
        )}

        {/* Filter Button */}
        <AButtonFilter open={openFilter} onClick={handleToggleFilter} />

        {/* Add New Button */}
        <AButton iconLeft={<PlusIcon />} onClick={handleNavigateCreatePage}>
          {t("newRegistration")}
        </AButton>
      </div>

      {/* Delete Confirmation Dialog */}
      <ODeletePointDialog
        open={openDelete}
        points={selectedPoint}
        onSuccess={() => table.toggleAllRowsSelected(false)}
        onOpenChange={() => handleToggleDeleteDialog(false)}
      />
    </div>
  );
};
