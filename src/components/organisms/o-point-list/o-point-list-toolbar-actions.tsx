import React from "react";
import { useTranslation } from "react-i18next";
import { useDebounceValue } from "usehooks-ts";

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
  draftFilter: PointListQueryParams;
  setDraftFilter: React.Dispatch<React.SetStateAction<PointListQueryParams>>;
}

export const OPointListToolbarActions = ({
  openFilter,
  setOpenFilter,
  setFilter,
  draftFilter,
  setDraftFilter,
}: Props) => {
  const { t } = useTranslation("list");

  const [isFetchingPointList, setIsFetchingPointList] = React.useState(false);

  const handleToggleFilter = () => {
    setOpenFilter((prev) => !prev);
  };

  const handleChangeKeyword = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;

    setDraftFilter((prev) => ({
      ...prev,
      keyword: value,
    }));
  };
  /**
   * Handle search point info list
   * @description If the value is empty, refetch the point info list
   * @param value - The value of the search input
   */
  const [debouncedKeyword] = useDebounceValue(draftFilter.keyword ?? "", 1000);

  React.useEffect(() => {
    setFilter({
      ...draftFilter,
      keyword: debouncedKeyword,
    });
  }, [debouncedKeyword]);
  const handleSearch = async (value?: string | number | readonly string[]) => {
    const keyword = String(value ?? "").trim();

    setIsFetchingPointList(true);

    const nextFilter = {
      ...draftFilter,
      keyword,
    };

    setDraftFilter(nextFilter);
    setFilter(nextFilter);

    if (!keyword) {
      await queryClient.refetchQueries({
        queryKey: QUERY_KEYS.LIST.POINTS({
          ...draftFilter,
          keyword: "",
        }),
      });
    }

    setIsFetchingPointList(false);
  };

  return (
    <div className="flex items-center justify-between">
      <MInputSearch
        placeholder={t("search")}
        value={draftFilter.keyword ?? ""}
        onChange={handleChangeKeyword}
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
