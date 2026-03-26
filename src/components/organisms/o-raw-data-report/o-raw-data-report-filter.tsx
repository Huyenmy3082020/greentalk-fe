import React, { useState } from "react";
import { useTranslation } from "react-i18next";

import type { ASelectOption } from "@/components/atoms/a-select/a-select.types";
import type { RawDataReportQueryParams } from "@/types/raw-report.type";
import type { UseQueryStatesKeysMap, UseQueryStatesReturn } from "nuqs";

import { AButton } from "@/components/atoms/a-button";
import { ASelect } from "@/components/atoms/a-select/a-select";
import { QUERY_KEYS } from "@/lib/configs";
import { EMPTY_DATA } from "@/lib/constants";
import { queryClient } from "@/providers/query-client";
import { usePointGroupQuery } from "@/services/hooks";

interface Props {
  filter: UseQueryStatesReturn<UseQueryStatesKeysMap<RawDataReportQueryParams>>[0];
  setFilter: UseQueryStatesReturn<UseQueryStatesKeysMap<RawDataReportQueryParams>>[1];
  isLoading: boolean;
}

export const ORawDataReportFilter = ({ filter, setFilter, isLoading }: Props) => {
  const { data: pointGroups } = usePointGroupQuery();
  const pointGroupOptions: ASelectOption[] = React.useMemo(() => {
    if (!pointGroups || pointGroups?.length === 0) return [];
    return (
      pointGroups?.map((item) => ({
        value: item?.id?.toString() || "",
        label: item?.name || EMPTY_DATA,
      })) ?? []
    );
  }, [pointGroups]);
  const { t } = useTranslation(["alarm", "common"]);

  const [valueSelect, setValueSelect] = useState(filter.groupId);
  const handleFilter = async () => {
    setFilter({ ...filter, groupId: valueSelect });
    if (!valueSelect || valueSelect === filter.groupId) {
      await queryClient.refetchQueries({
        queryKey: QUERY_KEYS.RAW_DATA_REPORT.GET_LIST({ groupId: String(valueSelect) }),
      });
    }
  };
  return (
    <div className="flex gap-2">
      <ASelect
        id="group"
        placeholder={t("alarm:group")}
        value={valueSelect}
        onChange={setValueSelect}
        options={pointGroupOptions}
        onClear={() => setFilter({ ...filter, groupId: "" })}
        clearable
        classNames={{
          label: "bg-card",
          wrapper: "w-[348px]",
        }}
        size={"md"}
      />
      <AButton type="button" onClick={handleFilter} loading={isLoading}>
        {t("common:button.search")}
      </AButton>
    </div>
  );
};
