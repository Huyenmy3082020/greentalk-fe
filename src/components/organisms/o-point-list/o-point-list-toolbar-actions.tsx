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
  filter: PointListQueryParams;
  setFilter: (filter: PointListQueryParams) => void;
  setOpenFilter: React.Dispatch<React.SetStateAction<boolean>>;
}
export const OPointListToolbarActions = ({
  openFilter,
  setOpenFilter,
  filter,
  setFilter,
}: Props) => {
  const { t } = useTranslation("list");
  const handleToggleFilter = () => {
    setOpenFilter((prev) => !prev);
  };
  const [isFetching, setIsFetching] = React.useState(false);

  const handleFilter = async (value: string) => {
    setIsFetching(true);

    setFilter({
      ...filter,
      keyword: value,
    });

    if (value?.trim()?.length === 0) {
      await queryClient.refetchQueries({
        queryKey: QUERY_KEYS.LIST.POINTS({
          ...filter,
          keyword: "",
          groupId: "",
          typeList: [],
          pointStatus: "",
          alertList: [],
        }),
      });
    }

    setIsFetching(false);
  };

  return (
    <div className="flex items-center justify-between">
      <MInputSearch
        placeholder={t("search")}
        value={filter.keyword}
        onSearch={(value) => handleFilter(value as string)}
        className="w-40 lg:w-56"
        maxLength={20}
        disabled={isFetching}
        isLoading={isFetching}
      />

      <AButtonFilter open={openFilter} onClick={handleToggleFilter} />
    </div>
  );
};
