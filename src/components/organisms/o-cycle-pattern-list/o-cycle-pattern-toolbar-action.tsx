import { useQueryClient } from "@tanstack/react-query";
import React from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { useDebounceValue } from "usehooks-ts";

import type { CyclePattern, CyclePatternRequest } from "@/types";
import type { Table } from "@tanstack/react-table";
import type { UseQueryStatesKeysMap, UseQueryStatesReturn } from "nuqs";

import { AButtonCreate } from "@/components/atoms/a-button";
import { ATableToolbar } from "@/components/atoms/a-table";
import { MInputSearch } from "@/components/molecules/m-input-search";
import { QUERY_KEYS, ROUTES } from "@/lib/configs";

interface OCyclePatternToolbarActionProps {
  table: Table<CyclePattern>;
  filter: CyclePatternRequest;
  setFilter: UseQueryStatesReturn<UseQueryStatesKeysMap<CyclePatternRequest>>[1];
}
export const OCyclePatternToolbarAction = ({
  table,
  filter,
  setFilter,
}: OCyclePatternToolbarActionProps) => {
  const { t } = useTranslation("cycle-pattern");
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const handleNavigateCreatePage = () => {
    navigate(ROUTES.DASHBOARD.UTILITY.CYCLE_PATTERN_EDIT);
  };

  const [keyword, setKeyword] = React.useState(filter.keyword ?? "");

  // useDebounceValue trả về tuple
  const [debouncedKeyword] = useDebounceValue(keyword, 1000);

  React.useEffect(() => {
    setFilter((prev) => ({
      ...prev,
      keyword: debouncedKeyword,
    }));
  }, [debouncedKeyword, setFilter]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setKeyword(e.target.value);
  };

  return (
    <div className="flex flex-1 flex-wrap items-center justify-between p-1">
      <MInputSearch
        placeholder={t("cyclePatternName")}
        value={keyword}
        onChange={handleChange}
        onSearch={() => {
          queryClient.invalidateQueries({
            queryKey: QUERY_KEYS.CYCLE_PATTERN.GET_LIST(),
            exact: false,
          });
        }}
        className="w-40 lg:w-56"
        maxLength={20}
      />

      <div className="flex items-center gap-2">
        <ATableToolbar table={table} className="flex items-center gap-2">
          <AButtonCreate onClick={handleNavigateCreatePage} />
        </ATableToolbar>
      </div>
    </div>
  );
};
