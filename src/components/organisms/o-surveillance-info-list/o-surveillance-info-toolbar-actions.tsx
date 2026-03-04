import React from "react";
import { useTranslation } from "react-i18next";

import type { ATableRowAction } from "@/components/atoms/a-table";
import type { SurveillanceInfo, SurveillanceInfoListRequest } from "@/types";
import type { Table } from "@tanstack/react-table";

import { AButtonDeleteRows, AButtonFilter } from "@/components/atoms/a-button";
import { MInputSearch } from "@/components/molecules/m-input-search";

interface OSurveillanceInfoToolbarActionsProps {
  table: Table<SurveillanceInfo>;
  openFilter: boolean;
  filter: SurveillanceInfoListRequest;
  onOpenFilter: React.Dispatch<React.SetStateAction<boolean>>;
  onRowsAction: (action: ATableRowAction<SurveillanceInfo>) => void;
  setFilter: (filter: SurveillanceInfoListRequest) => void;
}

export const OSurveillanceInfoToolbarActions = ({
  table,
  filter,
  openFilter,
  onOpenFilter,
  onRowsAction,
  setFilter,
}: OSurveillanceInfoToolbarActionsProps) => {
  const { t } = useTranslation("surveillance-info");
  const [isSearching, setIsSearching] = React.useState(false);

  const selectedRows = table.getFilteredSelectedRowModel().rows;

  const handleToggleDeleteDialog = () => {
    onRowsAction({ rows: selectedRows, variant: "delete" });
  };

  const handleSearch = (value?: string | number | readonly string[]) => {
    const keyword = String(value ?? "").trim();
    setIsSearching(true);
    setFilter({
      ...filter,
      keyword,
    });
    setIsSearching(false);
  };

  return (
    <div className="flex flex-1 flex-wrap items-center justify-between p-1 gap-4">
      <MInputSearch
        placeholder={t("pointName")}
        value={filter.keyword}
        onSearch={handleSearch}
        className="w-40 lg:w-[360px]"
        maxLength={20}
        disabled={isSearching}
        isLoading={isSearching}
      />

      <div className="flex items-center gap-2">
        <AButtonDeleteRows
          selectedRows={selectedRows.length}
          onDelete={handleToggleDeleteDialog}
          disabled={selectedRows.length === 0}
          onClearSelectedRows={() => table.toggleAllRowsSelected(false)}
        />

        <AButtonFilter open={openFilter} onClick={() => onOpenFilter(!openFilter)} />
      </div>
    </div>
  );
};
