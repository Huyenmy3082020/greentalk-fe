import React from "react";
import { useTranslation } from "react-i18next";

import type { PointListQueryParams, PointListPage } from "@/types";
import type { Table } from "@tanstack/react-table";

import { AButtonFilter } from "@/components/atoms/a-button";
import { MInputSearch } from "@/components/molecules/m-input-search";
import { QUERY_KEYS } from "@/lib/configs";
import { queryClient } from "@/providers/query-client";

interface Props {
  table: Table<PointListPage>;
  openFilter: boolean;
  setFilter: (filter: PointListQueryParams) => void;
  setOpenFilter: React.Dispatch<React.SetStateAction<boolean>>;
  filter: PointListQueryParams;
}

export const OPointListToolbarActions = ({
  openFilter,
  setOpenFilter,
  setFilter,
  filter,
}: Props) => {
  const { t } = useTranslation("list");

  const [isFetchingPointList, setIsFetchingPointList] = React.useState(false);

  const handleToggleFilter = () => {
    setOpenFilter((prev) => !prev);
  };

  /**
   * Handle search point info list
   * @description If the value is empty, refetch the point info list
   * @param value - The value of the search input
   */

  const handleSearch = async (value?: string | number | readonly string[]) => {
    const keyword = String(value ?? "").trim();

    setIsFetchingPointList(true);

    const nextFilter = {
      ...filter,
      keyword,
    };

    setFilter(nextFilter);

    if (!keyword.trim() || keyword === filter.keyword) {
      await queryClient.refetchQueries({
        queryKey: QUERY_KEYS.LIST.POINTS(nextFilter),
      });
    }

    setIsFetchingPointList(false);
  };

  return (
    <div className="flex items-center justify-between">
      <MInputSearch
        placeholder={t("search")}
        value={filter.keyword ?? ""}
        onSearch={handleSearch}
        className="w-40 lg:w-56"
        maxLength={20}
        disabled={isFetchingPointList}
        isLoading={isFetchingPointList}
      />

      <AButtonFilter open={openFilter} onClick={handleToggleFilter} />
    </div>
  );
};
