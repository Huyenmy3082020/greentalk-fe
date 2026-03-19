"use client";

import React from "react";
import { useTranslation } from "react-i18next";

import type { AMultiSelectOption } from "@/components/atoms/a-multi-select";
import type { ControlListPointQuery } from "@/types";

import { AButton } from "@/components/atoms/a-button";
import { ASelect } from "@/components/atoms/a-select";
import { useControlListMutations, useGroupControlListInfo } from "@/services/hooks";

interface OPointControlListFilterProps {
  filter: ControlListPointQuery;
  setFilter: (values: Partial<ControlListPointQuery>) => void;
}

export const OPointControlListFilter = ({ filter, setFilter }: OPointControlListFilterProps) => {
  const { t } = useTranslation("control-list");

  const { initPriority, isInitPriority } = useControlListMutations();

  const handleChangeGroup = (value: string) => {
    setFilter({ groupId: value });
  };

  const { data: groupOptionss } = useGroupControlListInfo();

  const groupOptions: AMultiSelectOption[] = React.useMemo(() => {
    return (
      groupOptionss?.map((item) => ({
        value: String(item?.id ?? ""),
        label: String(item?.name ?? ""),
      })) ?? []
    );
  }, [groupOptionss]);

  const handleClick = () => {
    initPriority();
  };

  return (
    <div className="mb-4 flex w-full min-w-0 flex-col gap-3 sm:flex-row sm:items-center">
      <div className="w-full min-w-0 sm:w-[320px]">
        <ASelect
          options={groupOptions}
          value={(filter.groupId as string) ?? ""}
          onChange={handleChangeGroup}
          placeholder={t("select.placeholder")}
          clearable
        />
      </div>

      <div className="w-full sm:ml-auto sm:w-auto">
        <AButton className="w-full sm:w-auto" onClick={handleClick} loading={isInitPriority}>
          {t("initialize")}
        </AButton>
      </div>
    </div>
  );
};
