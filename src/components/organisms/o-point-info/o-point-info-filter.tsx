import React from "react";
import { useTranslation } from "react-i18next";

import type { ASelectOption } from "@/components/atoms/a-select/a-select.types";
import type { PointInfoListRequest } from "@/types";

import { AMultiSelect, type AMultiSelectOption } from "@/components/atoms/a-multi-select";
import { ASelect } from "@/components/atoms/a-select/a-select";
import { MCardFilter } from "@/components/molecules/m-card-filter";
import { EMPTY_DATA } from "@/lib/constants";
import { usePointGroupQuery, useUnitListQuery, usePointTypeListQuery } from "@/services/hooks";

interface Props {
  open?: boolean;
  filter: PointInfoListRequest;
  onRest: () => void;
  setFilter: (filter: PointInfoListRequest) => void;
  onOpenChange?: (open: boolean) => void;
}

export const OPointInfoFilter = ({ filter, open, onRest, setFilter, onOpenChange }: Props) => {
  const { t } = useTranslation("point-info");

  const { data: pointGroups } = usePointGroupQuery();
  const { data: pointTypes } = usePointTypeListQuery({});
  const { data: units } = useUnitListQuery({});

  const pointGroupOptions: ASelectOption[] = React.useMemo(() => {
    if (!pointGroups || pointGroups?.length === 0) return [];
    return (
      pointGroups?.map((item) => ({
        value: item?.id?.toString() || "",
        label: item?.name || EMPTY_DATA,
      })) ?? []
    );
  }, [pointGroups]);

  const pointTypeOptions: AMultiSelectOption[] = React.useMemo(() => {
    if (!pointTypes || pointTypes?.length === 0) return [];
    return (
      pointTypes?.map((item) => ({
        value: item?.pointTypeId?.toString() || "",
        label: item?.pointTypeName || EMPTY_DATA,
      })) ?? []
    );
  }, [pointTypes]);

  const unitOptions: AMultiSelectOption[] = React.useMemo(() => {
    return (
      units?.map((item) => ({
        value: item?.unitId?.toString() || "",
        label: item?.unitName || EMPTY_DATA,
      })) ?? []
    );
  }, [units]);

  /**
   * Reset filter selections (UI + URL state).
   * @param _unused - No params.
   */
  const handleReset = () => {
    onRest();
  };

  return (
    <MCardFilter
      open={open}
      onOpenChange={onOpenChange}
      onReset={handleReset}
      classNames={{
        content: "grid-cols-3",
      }}
    >
      <ASelect
        id="group"
        label={t("group")}
        placeholder={t("group")}
        value={filter.groupId}
        onChange={(value) => setFilter({ ...filter, groupId: value })}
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
          const typeList = selected.map(Number);
          setFilter({
            ...filter,
            typeList,
          });
        }}
        options={pointTypeOptions}
        showSearch={false}
      />
      <AMultiSelect
        id="unitIds"
        label={t("unit")}
        placeholder={t("unit")}
        selected={filter.unitIds.map(String)}
        onChange={(selected) => {
          const unitIds = selected.map(Number);
          setFilter({
            ...filter,
            unitIds,
          });
        }}
        options={unitOptions}
        showSearch={false}
        classNames={{
          label: "bg-card",
        }}
      />
    </MCardFilter>
  );
};
