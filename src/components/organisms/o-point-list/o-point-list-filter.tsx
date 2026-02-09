import React, { useMemo } from "react";
import { useTranslation } from "react-i18next";

import { getAlertOptions, getDigitalStatusOptions } from "./o-point-list-helper";

import type { PointListQueryParams } from "@/types";

import { AMultiSelect, type AMultiSelectOption } from "@/components/atoms/a-multi-select";
import { ASelect, type ASelectOption } from "@/components/atoms/a-select";
import { MCardFilter } from "@/components/molecules/m-card-filter";
import { usePointGroupQuery, usePointTypeListQuery } from "@/services/hooks";

interface OPointListFilterProps {
  open?: boolean;
  filter: PointListQueryParams;
  onFilter: (filter: PointListQueryParams) => void;
  onRest: () => void;
  onOpenChange?: (open: boolean) => void;
}
export const OPointListFilter = ({
  open,
  filter,
  onRest,
  onFilter,
  onOpenChange,
}: OPointListFilterProps) => {
  const { t } = useTranslation("list");

  const groups = usePointGroupQuery();
  const [draftFilter, setDraftFilter] = React.useState<PointListQueryParams>(filter);

  const { data: pointTypes } = usePointTypeListQuery({});
  const pointTypeOptions: AMultiSelectOption[] = React.useMemo(() => {
    return (
      pointTypes?.map((item) => ({
        value: item?.pointTypeId?.toString() || "",
        label: item?.pointTypeName || "ー",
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
   * Apply current filter selections.
   * @param _unused - No params.
   */
  const handleApply = () => {
    onFilter(draftFilter);
  };

  /**
   * Reset filter selections (UI + URL state).
   * @param _unused - No params.
   */

  const handleReset = () => {
    setDraftFilter({
      keyword: "",
      groupId: "",
      typeList: [],
      pointStatus: "",
      alertList: [],
    });
    onRest();
  };

  React.useEffect(() => {
    if (!open) return;
    setDraftFilter(filter);
  }, [open, filter]);
  const ALERTS = useMemo(() => getAlertOptions(t), [t]);
  const STATUS = useMemo(() => getDigitalStatusOptions(t), [t]);
  return (
    <MCardFilter
      open={open}
      onOpenChange={onOpenChange}
      onReset={handleReset}
      onApply={handleApply}
    >
      <ASelect
        id="groupId"
        label={t("filterCollapsible.group")}
        placeholder={t("filterCollapsible.group")}
        value={draftFilter.groupId}
        onChange={(value) => setDraftFilter({ ...draftFilter, groupId: value })}
        options={pointGroupOptions}
        clearable
      />
      <ASelect
        id="pointStatusList"
        label={t("filterCollapsible.pointStatusList")}
        placeholder={t("filterCollapsible.pointStatusList")}
        value={draftFilter.pointStatus}
        onChange={(value) => setDraftFilter({ ...draftFilter, pointStatus: value })}
        options={STATUS}
        clearable
      />
      <AMultiSelect
        id="pointType"
        label={t("filterCollapsible.typeList")}
        placeholder={t("filterCollapsible.typeList")}
        onChange={(selected: string[]) => setDraftFilter({ ...draftFilter, typeList: selected })}
        selected={draftFilter.typeList}
        options={pointTypeOptions}
        showSearch={false}
      />
      <AMultiSelect
        id="alert"
        label={t("filterCollapsible.alertList")}
        placeholder={t("filterCollapsible.alertList")}
        options={ALERTS}
        selected={draftFilter.alertList}
        showSearch={false}
        classNames={{ label: "bg-card" }}
        onChange={(selected: string[]) => setDraftFilter({ ...draftFilter, alertList: selected })}
      />
    </MCardFilter>
  );
};
