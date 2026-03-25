"use client";

import React from "react";
import { useTranslation } from "react-i18next";

import type { AMultiSelectOption } from "@/components/atoms/a-multi-select";
import type { ControlListPointQuery } from "@/types";

import { AButton } from "@/components/atoms/a-button";
import { ASelect } from "@/components/atoms/a-select";
import { QUERY_KEYS } from "@/lib/configs";
import { cn } from "@/lib/utils";
import { queryClient } from "@/providers/query-client";
import { useControlListMutations, useGroupControlListInfo } from "@/services/hooks";

interface OPointControlListFilterProps {
  filter: ControlListPointQuery;
  setFilter: (values: Partial<ControlListPointQuery>) => void;
  isLoading: boolean;
}

export const OPointControlListFilter = ({
  filter,
  setFilter,
  isLoading,
}: OPointControlListFilterProps) => {
  const { t } = useTranslation("control-list");

  const { initPriority, isInitPriority } = useControlListMutations();

  const { data: groupOptionss } = useGroupControlListInfo();

  const groupOptions: AMultiSelectOption[] = React.useMemo(() => {
    return (
      groupOptionss?.map((item) => ({
        value: String(item?.id ?? ""),
        label: String(item?.name ?? ""),
      })) ?? []
    );
  }, [groupOptionss]);

  const [draftGroupId, setDraftGroupId] = React.useState<string>((filter.groupId as string) ?? "");

  const handleClick = () => {
    initPriority();
  };

  const handleSearch = async () => {
    setFilter({
      groupId: draftGroupId || "",
    });
    if (!draftGroupId.trim() || draftGroupId === filter.groupId) {
      await queryClient.refetchQueries({
        queryKey: QUERY_KEYS.POINT_CONTROL.GET_LIST({ groupId: draftGroupId }),
        exact: false,
      });
    }
  };

  return (
    <div className="mb-4 flex w-full min-w-0 flex-col gap-3 sm:flex-row sm:items-center">
      <div className="flex items-center gap-2">
        <ASelect
          id="groupId"
          options={groupOptions}
          placeholder={t("select.placeholder")}
          value={draftGroupId}
          onChange={(value) => {
            setDraftGroupId(value);
          }}
          classNames={{
            wrapper: "w-[230px] lg:w-[350px]",
          }}
          size="lg"
          clearable
        />

        <AButton type="button" className="shrink-0" onClick={handleSearch} loading={isLoading}>
          {t("search")}
        </AButton>
      </div>

      <div className="w-full sm:ml-auto sm:w-auto">
        <AButton
          variant="outline"
          className={cn(
            "flex-1 gap-2 text-red-500 border-red-500",
            "hover:text-white hover:bg-red-500",
          )}
          onClick={handleClick}
          loading={isInitPriority}
        >
          {t("initialize")}
        </AButton>
      </div>
    </div>
  );
};
