import { useQueryClient } from "@tanstack/react-query";
import { PlusIcon } from "lucide-react";
import React from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

import type { CyclePattern, CyclePatternRequest } from "@/types";
import type { Table } from "@tanstack/react-table";

import { AButton } from "@/components/atoms/a-button";
import { ATableToolbar } from "@/components/atoms/a-table";
import { MInputSearch } from "@/components/molecules/m-input-search";
import { QUERY_KEYS, ROUTES } from "@/lib/configs";

interface OCyclePatternToolbarActionProps {
  table: Table<CyclePattern>;
  filter: CyclePatternRequest;
  setFilter: (filter: CyclePatternRequest) => void;
}
export const OCyclePatternToolbarAction = ({
  table,
  filter,
  setFilter,
}: OCyclePatternToolbarActionProps) => {
  const { t } = useTranslation("cycle-pattern");
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [isFetchingCycle, setIsFetchingCycle] = React.useState(false);

  const handleFilter = async (value: string) => {
    setIsFetchingCycle(true);

    setFilter({
      ...filter,
      keyword: value,
    });

    if (value?.trim()?.length === 0) {
      await queryClient.refetchQueries({
        queryKey: QUERY_KEYS.CYCLE_PATTERN.GET_LIST({
          ...filter,
          keyword: "",
        }),
      });
    }

    setIsFetchingCycle(false);
  };

  const handleNavigateCreatePage = () => {
    navigate(ROUTES.DASHBOARD.UTILITY.CYCLE_PATTERN_EDIT);
  };

  return (
    <div className="flex flex-1 flex-wrap items-center justify-between p-1">
      <MInputSearch
        placeholder={t("cyclePatternName")}
        value={filter.keyword}
        onSearch={(value) => handleFilter(value as string)}
        className="w-40 lg:w-56"
        maxLength={20}
        disabled={isFetchingCycle}
        isLoading={isFetchingCycle}
      />

      <div className="flex items-center gap-2">
        <ATableToolbar table={table} className="flex items-center gap-2">
          <AButton iconLeft={<PlusIcon />} onClick={handleNavigateCreatePage}>
            {t("newRegistration")}
          </AButton>
        </ATableToolbar>
      </div>
    </div>
  );
};
