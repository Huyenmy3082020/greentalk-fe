import React, { useMemo } from "react";
import { useTranslation } from "react-i18next";

import { getDigitalStatusOptions } from "./o-point-list-helper";

import type { ASelectOption } from "@/components/atoms/a-select/a-select.types";
import type { PointListQueryParams } from "@/types";

import { AMultiSelect, type AMultiSelectOption } from "@/components/atoms/a-multi-select";
import { ASelect } from "@/components/atoms/a-select/a-select";
import { MCardFilter } from "@/components/molecules/m-card-filter";
import { EMPTY_DATA } from "@/lib/constants";
import { usePointGroupQuery, usePointTypeListQuery } from "@/services/hooks";

interface OPointListFilterProps {
  open?: boolean;
  onRest: () => void;
  onOpenChange?: (open: boolean) => void;
  filter: PointListQueryParams;
  setFilter: (filter: PointListQueryParams) => void;
}
export const OPointListFilter = ({
  open,
  onRest,
  onOpenChange,
  filter,
  setFilter,
}: OPointListFilterProps) => {
  const { t } = useTranslation("list");

  const groups = usePointGroupQuery();

  const { data: pointTypes } = usePointTypeListQuery({});
  const pointTypeOptions: AMultiSelectOption[] = React.useMemo(() => {
    return (
      pointTypes?.map((item) => ({
        value: item?.pointTypeId?.toString() || "",
        label: item?.pointTypeName || EMPTY_DATA,
      })) ?? []
    );
  }, [pointTypes]);
  const pointGroupOptions: ASelectOption[] = React.useMemo(() => {
    return (
      groups?.data?.map((item) => ({
        value: item.id.toString(),
        label: item.name,
      })) ?? []
    );
  }, [groups]);

  /**
   * Reset filter selections (UI + URL state).
   * @param _unused - No params.
   */
  const handleReset = () => {
    setFilter({
      ...filter,
      groupId: "",
      typeList: [],
      pointStatus: "",
      alertList: [],
    });

    onRest();
  };

  const STATUS = useMemo(() => getDigitalStatusOptions(t), [t]);

  return (
    <MCardFilter
      open={open}
      onOpenChange={onOpenChange}
      onReset={handleReset}
      classNames={{ content: "grid-cols-3" }}
    >
      <ASelect
        id="groupId"
        label={t("filterCollapsible.group")}
        placeholder={t("filterCollapsible.group")}
        value={filter.groupId}
        onChange={(value) => setFilter({ ...filter, groupId: value })}
        options={pointGroupOptions}
        clearable
      />
      <ASelect
        id="pointStatusList"
        label={t("filterCollapsible.pointStatusList")}
        placeholder={t("filterCollapsible.pointStatusList")}
        value={filter.pointStatus}
        onChange={(value) => setFilter({ ...filter, pointStatus: value })}
        options={STATUS}
        clearable
      />
      <AMultiSelect
        id="pointType"
        label={t("filterCollapsible.typeList")}
        placeholder={t("filterCollapsible.typeList")}
        onChange={(selected: string[]) => setFilter({ ...filter, typeList: selected })}
        selected={filter.typeList}
        options={pointTypeOptions}
        showSearch={false}
      />
    </MCardFilter>
  );
};
