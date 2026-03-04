import React from "react";
import { useTranslation } from "react-i18next";

import { surveillancePointTypeOptions } from "./o-surveillance-info.helper";

import type { SurveillanceInfoListRequest } from "@/types";

import { AMultiSelect } from "@/components/atoms/a-multi-select";
import { ASelect, type ASelectOption } from "@/components/atoms/a-select";
import { MCardFilter } from "@/components/molecules/m-card-filter";
import { EMPTY_DATA } from "@/lib/constants";
import { usePointGroupQuery } from "@/services/hooks";

interface OSurveillanceInfoFilterProps {
  open?: boolean;
  filter: SurveillanceInfoListRequest;
  onReset: () => void;
  setFilter: (filter: SurveillanceInfoListRequest) => void;
  onOpenChange?: (open: boolean) => void;
}

export const OSurveillanceInfoFilter = ({
  filter,
  open,
  onReset,
  setFilter,
  onOpenChange,
}: OSurveillanceInfoFilterProps) => {
  const { t } = useTranslation("surveillance-info");
  const { data: pointGroups } = usePointGroupQuery();

  const pointGroupOptions: ASelectOption[] = React.useMemo(() => {
    if (!pointGroups || pointGroups.length === 0) return [];
    return pointGroups.map((group) => ({
      value: String(group.id),
      label: group.name || EMPTY_DATA,
    }));
  }, [pointGroups]);

  return (
    <MCardFilter
      open={open}
      onOpenChange={onOpenChange}
      onReset={onReset}
      classNames={{
        content: "grid-cols-2 max-sm:grid-cols-1",
      }}
    >
      <ASelect
        id="group"
        label={t("group")}
        placeholder={t("group")}
        value={filter.group}
        onChange={(value) => setFilter({ ...filter, group: value })}
        options={pointGroupOptions}
        clearable
        classNames={{
          label: "bg-card",
        }}
      />

      <AMultiSelect
        id="typeList"
        label={t("pointType")}
        placeholder={t("pointType")}
        selected={filter.typeList.map(String)}
        onChange={(selected) => {
          setFilter({
            ...filter,
            typeList: selected.map(Number),
          });
        }}
        options={surveillancePointTypeOptions}
        showSearch={false}
      />
    </MCardFilter>
  );
};
