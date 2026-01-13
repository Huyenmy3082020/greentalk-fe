import React from "react";
import { useTranslation } from "react-i18next";

import type { FilterPoint } from "@/types";

import { AMultiSelect } from "@/components/atoms/a-multi-select";
import { ASelect } from "@/components/atoms/a-select";
import { MCardFilter } from "@/components/molecules/m-card-filter";

const POINT_TYPES = [
  { value: "Pi", label: "Pi" },
  { value: "Ai", label: "Ai" },
  { value: "Ai Enum", label: "Ai Enum" },
  { value: "Do", label: "Do" },
  { value: "Ao", label: "Ao" },
];

const UNITS = [
  { value: "kWh", label: "kWh" },
  { value: "kW", label: "kW" },
  { value: "%", label: "%" },
];

const GROUPS = [
  { value: "group1", label: "グループ1" },
  { value: "group2", label: "グループ2" },
];
const STATUS = [
  { value: "on", label: "ON" },
  { value: "off", label: "OFF" },
];

interface OPointListFilterProps {
  open?: boolean;
  filter: FilterPoint;
  onFilter: (filter: FilterPoint) => void;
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

  const [filterPoint, setFilterPoint] = React.useState<FilterPoint>(filter);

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
    setFilterPoint({ groupId: "", status: "", pointType: [], alert: [] });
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
    >
      <ASelect
        id="groupId"
        label={t("filterCollapsible.group")}
        placeholder={t("filterCollapsible.group")}
        value={filterPoint.groupId}
        onChange={(value) => setFilterPoint((prev) => ({ ...prev, groupId: value }))}
        options={GROUPS}
      />
      <ASelect
        id="status"
        label={t("filterCollapsible.status")}
        placeholder={t("filterCollapsible.status")}
        value={filterPoint.status}
        onChange={(value) => setFilterPoint((prev) => ({ ...prev, status: value }))}
        options={STATUS}
      />
      <AMultiSelect
        id="pointType"
        label={t("filterCollapsible.type")}
        placeholder={t("filterCollapsible.type")}
        onChange={(selected: string[]) =>
          setFilterPoint((prev) => ({ ...prev, pointType: selected }))
        }
        selected={filterPoint.pointType}
        options={POINT_TYPES}
        showSearch={false}
      />
      <AMultiSelect
        id="alert"
        label={t("filterCollapsible.alarm")}
        placeholder={t("filterCollapsible.alarm")}
        onChange={(selected: string[]) => setFilterPoint((prev) => ({ ...prev, alert: selected }))}
        selected={filterPoint.alert}
        options={UNITS}
        showSearch={false}
        classNames={{
          label: "bg-card",
        }}
      />
    </MCardFilter>
  );
};
