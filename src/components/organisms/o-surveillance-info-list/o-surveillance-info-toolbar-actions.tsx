import React from "react";
import { useTranslation } from "react-i18next";

import type { SurveillanceInfo, SurveillanceInfoListParams } from "@/types";
import type { Table } from "@tanstack/react-table";

import { AButtonDeleteRows, AButtonFilter } from "@/components/atoms/a-button";
import { MInputSearch } from "@/components/molecules/m-input-search";
import { QUERY_KEYS } from "@/lib/configs";
import { queryClient } from "@/providers/query-client";

interface OSurveillanceInfoToolbarActionsProps {
  table: Table<SurveillanceInfo>;
  openFilter: boolean;
  filter: SurveillanceInfoListParams;
  onOpenFilter: React.Dispatch<React.SetStateAction<boolean>>;
  setFilter: (filter: SurveillanceInfoListParams) => void;
}

export const OSurveillanceInfoToolbarActions = ({
  table,
  filter,
  openFilter,
  onOpenFilter,
  setFilter,
}: OSurveillanceInfoToolbarActionsProps) => {
  const { t } = useTranslation("surveillance-info");
  const [isSearching, setIsSearching] = React.useState(false);

  const selectedRows = table.getFilteredSelectedRowModel().rows;

  const handleSearch = async (value?: string | number | readonly string[]) => {
    const keyword = String(value ?? "").trim();
    setIsSearching(true);
    if (keyword.trim().length === 0 || keyword === filter.keyword) {
      await queryClient.refetchQueries({
        queryKey: QUERY_KEYS.SURVEILLANCE_INFO.GET_LIST(filter),
        exact: false,
      });
    }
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
          className="hidden"
          selectedRows={selectedRows.length}
          disabled={selectedRows.length === 0}
          onClearSelectedRows={() => table.toggleAllRowsSelected(false)}
        />

        <AButtonFilter open={openFilter} onClick={() => onOpenFilter(!openFilter)} />
      </div>
    </div>
  );
};
