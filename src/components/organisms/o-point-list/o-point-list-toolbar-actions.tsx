import React from "react";
import { useTranslation } from "react-i18next";

import type { PointListQueryParams, PointListPage } from "@/types";
import type { Table } from "@tanstack/react-table";

import { AButtonFilter } from "@/components/atoms/a-button";
import { MInputSearch } from "@/components/molecules/m-input-search";
interface Props {
  table: Table<PointListPage>;
  openFilter: boolean;
  setFilter: (filter: PointListQueryParams) => void;
  setOpenFilter: React.Dispatch<React.SetStateAction<boolean>>;
  draftFilter: PointListQueryParams;
  setDraftFilter: (filter: PointListQueryParams) => void;
}
export const OPointListToolbarActions = ({
  openFilter,
  setOpenFilter,
  setFilter,
  draftFilter,
  setDraftFilter,
}: Props) => {
  const { t } = useTranslation("list");
  const handleToggleFilter = () => {
    setOpenFilter((prev) => !prev);
  };
  const handleFilter = (value: string) => {
    const nextFilter = {
      ...draftFilter,
      keyword: value,
    };

    setFilter(nextFilter);
  };

  return (
    <div className="flex items-center justify-between">
      <MInputSearch
        placeholder={t("search")}
        value={draftFilter.keyword}
        onSearch={(value) => handleFilter(value as string)}
        className="w-40 lg:w-56"
        maxLength={20}
        onChange={(e) =>
          setDraftFilter({
            ...draftFilter,
            keyword: e.target.value,
          })
        }
      />

      <AButtonFilter open={openFilter} onClick={handleToggleFilter} />
    </div>
  );
};
