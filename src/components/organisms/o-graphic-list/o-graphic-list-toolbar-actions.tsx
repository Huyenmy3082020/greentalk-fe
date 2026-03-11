import { ListIcon, PlusIcon } from "lucide-react";
import React from "react";

import type { GraphicListQuery } from "@/types";
import type { TFunction } from "i18next";

import { AButton } from "@/components/atoms/a-button";
import { MInputSearch } from "@/components/molecules/m-input-search";
import { QUERY_KEYS } from "@/lib/configs";
import { queryClient } from "@/providers/query-client";

interface Props {
  setFilter: (filter: GraphicListQuery) => void;
  t: TFunction;
  filter: GraphicListQuery;
  handleOnClickTemplate?: () => void;
  handleOnClickNewRegistration?: () => void;
}

export const OGraphicListToobarAction = ({
  setFilter,
  t,
  filter,
  handleOnClickTemplate,
  handleOnClickNewRegistration,
}: Props) => {
  const [isFetchingGraphicList, setIsFetchingGraphicList] = React.useState(false);
  /**
   * Handle search point info list
   * @description If the value is empty, refetch the point info list
   * @param value - The value of the search input
   */
  const handleSearch = async (value?: string | number | readonly string[]) => {
    setIsFetchingGraphicList(true);

    const keyword = typeof value === "string" ? value : "";

    const nextFilter: GraphicListQuery = {
      ...filter,
      name: keyword,
    };

    setFilter(nextFilter);

    if (!keyword.trim()) {
      await queryClient.refetchQueries({
        queryKey: QUERY_KEYS.GRAPHIC.GET_LIST(nextFilter),
        exact: false,
      });
    }

    setIsFetchingGraphicList(false);
  };
  const handleChangeKeyword = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;

    setFilter({
      name: value,
    });
  };
  return (
    <div className="flex items-center justify-between">
      <MInputSearch
        placeholder={t("search.placeholder")}
        value={filter.name ?? ""}
        onChange={handleChangeKeyword}
        onSearch={handleSearch}
        className="w-40 lg:w-56"
        maxLength={20}
        disabled={isFetchingGraphicList}
        isLoading={isFetchingGraphicList}
      />

      <div className="flex items-center gap-2">
        <AButton iconLeft={<ListIcon />} onClick={handleOnClickTemplate}>
          {t("button.template")}
        </AButton>
        <AButton iconLeft={<PlusIcon />} onClick={handleOnClickNewRegistration}>
          {t("button.newRegistration")}
        </AButton>
      </div>
    </div>
  );
};
