import React from "react";
import { useTranslation } from "react-i18next";

import type { PointInfoListRequest } from "@/types";

import { AMultiSelect, type AMultiSelectOption } from "@/components/atoms/a-multi-select";
import { ASelect, type ASelectOption } from "@/components/atoms/a-select";
import { MCardFilter } from "@/components/molecules/m-card-filter";
import { EMPTY_DATA } from "@/lib/constants";
import { usePointGroupQuery, useUnitListQuery, usePointTypeListQuery } from "@/services/hooks";

interface Props {
  open?: boolean;
  filter: PointInfoListRequest;
  onFilter: (filter: PointInfoListRequest) => void;
  onRest: () => void;
  onOpenChange?: (open: boolean) => void;
}

export const OPointInfoFilter = ({ filter, open, onFilter, onRest, onOpenChange }: Props) => {
  const { t } = useTranslation("point-info");

  const { data: pointGroups } = usePointGroupQuery();
  const { data: pointTypes } = usePointTypeListQuery({});
  const { data: units } = useUnitListQuery({});

  const [filterPoint, setFilterPoint] = React.useState<PointInfoListRequest>(filter);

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
   * Apply current filter selections.
   * @param _unused - No params.
   */
  const handleApply = () => {
    onFilter(filterPoint);
  };

  /**
   * Reset filter selections (UI + URL state).
   * @param _unused - No params.
   */
  const handleReset = () => {
    setFilterPoint({ ...filter, group: "", typeList: [], unitIds: [] });
    onRest();
  };

  React.useEffect(() => {
    if (!open) return;
    setFilterPoint(filter);
  }, [open, filter]);

  return (
    <MCardFilter
      open={open}
      onOpenChange={onOpenChange}
      onReset={handleReset}
      onApply={handleApply}
      classNames={{
        content: "grid-cols-3",
      }}
    >
      <ASelect
        id="group"
        label={t("group")}
        placeholder={t("group")}
        value={filterPoint.group}
        onChange={(value) => setFilterPoint((prev) => ({ ...prev, group: value }))}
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
        onChange={(selected: string[]) =>
          setFilterPoint((prev) => ({ ...prev, typeList: selected.map((type) => parseInt(type)) }))
        }
        selected={filterPoint.typeList.map((type) => type.toString())}
        options={pointTypeOptions}
        showSearch={false}
        classNames={{
          label: "bg-card",
        }}
      />
      <AMultiSelect
        id="unitIds"
        label={t("unit")}
        placeholder={t("unit")}
        onChange={(selected: string[]) =>
          setFilterPoint((prev) => ({
            ...prev,
            unitIds: selected.map((unitId) => parseInt(unitId)),
          }))
        }
        selected={filterPoint.unitIds.map((unitId) => unitId.toString())}
        options={unitOptions}
        showSearch={false}
        classNames={{
          label: "bg-card",
        }}
      />
    </MCardFilter>
  );
};
