import React from "react";
import { useTranslation } from "react-i18next";

import type { FilterPointInfo } from "@/types";

import { AButton } from "@/components/atoms/a-button";
import { ACollapsible } from "@/components/atoms/a-collapsible/a-collapsible";
import { AMultiSelect } from "@/components/atoms/a-multi-select";
import { ASelect } from "@/components/atoms/a-select";
import { Card, CardContent, CardFooter } from "@/components/ui/card";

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

interface Props {
  open?: boolean;
  filter: FilterPointInfo;
  onFilter: (filter: FilterPointInfo) => void;
  onRest: () => void;
  onOpenChange?: (open: boolean) => void;
}

export const OPointInfoFilter = ({ filter, open, onFilter, onRest, onOpenChange }: Props) => {
  const { t } = useTranslation("point-info");

  const [filterPoint, setFilterPoint] = React.useState<FilterPointInfo>(filter);

  React.useEffect(() => {
    if (!open) return;
    setFilterPoint(filter);
  }, [open, filter]);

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
    setFilterPoint({ groupId: "", type: [], unit: [] });
    onRest();
  };

  return (
    <ACollapsible open={open} onOpenChange={onOpenChange}>
      <Card className="rounded-2xl py-4 border-none">
        <CardContent className="px-4 grid grid-cols-3 gap-6">
          <ASelect
            id="groupId"
            label={t("group")}
            placeholder={t("group")}
            value={filterPoint.groupId}
            onChange={(value) => setFilterPoint((prev) => ({ ...prev, groupId: value }))}
            options={GROUPS}
            classNames={{
              label: "bg-card",
            }}
          />
          <AMultiSelect
            id="type"
            label={t("pointType")}
            placeholder={t("pointType")}
            onChange={(selected: string[]) =>
              setFilterPoint((prev) => ({ ...prev, type: selected }))
            }
            selected={filterPoint.type}
            options={POINT_TYPES}
            showSearch={false}
            classNames={{
              label: "bg-card",
            }}
          />
          <AMultiSelect
            id="unit"
            label={t("unit")}
            placeholder={t("unit")}
            onChange={(selected: string[]) =>
              setFilterPoint((prev) => ({ ...prev, unit: selected }))
            }
            selected={filterPoint.unit}
            options={UNITS}
            showSearch={false}
            classNames={{
              label: "bg-card",
            }}
          />
        </CardContent>
        <CardFooter className="px-4 gap-4 justify-end">
          <AButton variant="ghost" onClick={handleReset}>
            {t("filterSection.reset")}
          </AButton>
          <AButton onClick={handleApply}>{t("filterSection.apply")}</AButton>
        </CardFooter>
      </Card>
    </ACollapsible>
  );
};
