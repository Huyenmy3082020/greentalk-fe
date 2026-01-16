import { PlusIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

import type { CyclePattern, CyclePatternRequest } from "@/types";
import type { Table } from "@tanstack/react-table";

import { AButton } from "@/components/atoms/a-button";
import { ATableToolbar } from "@/components/atoms/a-table";
import { MInputSearch } from "@/components/molecules/m-input-search";
import { ROUTES } from "@/lib/configs";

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
  const handleFilter = (value: string) => {
    setFilter({
      ...filter,
      keyword: value,
    });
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
