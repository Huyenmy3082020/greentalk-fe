import React from "react";
import { useTranslation } from "react-i18next";

import { useControlSettingsContext } from "./o-control-settings-provider";

import { AButton } from "@/components/atoms/a-button";
import { ASelect, type ASelectOption } from "@/components/atoms/a-select";
import { Subtitle1 } from "@/components/atoms/a-typography";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { EMPTY_DATA } from "@/lib/constants";
import {
  useControlSettingsPointTypeQuery,
  useControlSettingsUnitQuery,
  usePointGroupQuery,
} from "@/services/hooks";
import { ControlSettingsModeValue, PointType, type ControlSettingsMode } from "@/types";

export const OControlSettingsFilter = () => {
  const { t } = useTranslation("control-settings");
  const { searchState, isSearching, isExecuting, handleSearchStateChange, handleSearch } =
    useControlSettingsContext();

  const { data: groups, isLoading: isGroupLoading } = usePointGroupQuery();
  const { data: pointTypeList, isLoading: isPointTypeLoading } = useControlSettingsPointTypeQuery({
    mode: searchState.mode,
  });
  const { data: units, isLoading: isUnitLoading } = useControlSettingsUnitQuery(
    searchState.mode,
    {
      groupId: searchState?.groupId,
      pointType: searchState.pointType !== EMPTY_DATA ? searchState.pointType : "",
    },
    {
      enabled: !!searchState?.pointType,
    },
  );

  const groupOptions = React.useMemo<ASelectOption[]>(
    () => groups.map((g) => ({ value: String(g.id), label: g.name })),
    [groups],
  );

  const unitOptions = React.useMemo<ASelectOption[]>(
    () => (units ?? []).map((u) => ({ value: String(u.unitId), label: u.unitName ?? EMPTY_DATA })),
    [units],
  );

  const pointTypeOptions = React.useMemo<ASelectOption[]>(
    () =>
      (pointTypeList ?? []).map((p) => ({
        value: String(p.pointTypeId ?? EMPTY_DATA),
        label: p?.pointTypeName || EMPTY_DATA,
      })),
    [pointTypeList],
  );
  const modeItems = React.useMemo(
    () => [
      { id: "batch-mode", value: ControlSettingsModeValue.BATCH, label: t("toolbar.batchMode") },
      {
        id: "individual-mode",
        value: ControlSettingsModeValue.INDIVIDUAL,
        label: t("toolbar.individualMode"),
      },
    ],
    [t],
  );

  const handleGroupChange = (value: string) => {
    handleSearchStateChange({
      ...searchState,
      groupId: value,
      unitId: "",
      unitName: "",
    });
  };

  const handlePointTypeChange = (value: string, options?: ASelectOption) => {
    const pointTypeName = options?.label;
    const pointType = value;
    // Reset unit when pointType is not Ao
    const unitId = pointTypeName === PointType.AO ? searchState.unitId : "";
    const unitName = pointTypeName === PointType.AO ? searchState.unitName : "";
    handleSearchStateChange({ ...searchState, pointType, pointTypeName, unitId, unitName });
  };

  const handleUnitChange = (value: string, options?: ASelectOption) => {
    const unitId = value;
    const unitName = options?.label;
    handleSearchStateChange({ ...searchState, unitId, unitName });
  };

  const handleModeChange = (value: ControlSettingsMode) => {
    handleSearchStateChange({ ...searchState, mode: value });
  };

  React.useEffect(() => {
    if (pointTypeOptions.length === 0) return;

    const validValues = pointTypeOptions.map((o) => o.value);

    if (searchState?.pointType && !validValues.includes(searchState?.pointType)) {
      const first = pointTypeOptions[0];

      const newSearchState = {
        ...searchState,
        pointType: first?.value ?? "",
        pointTypeName: first?.label ?? "",
        unitId: "",
      };
      handleSearchStateChange(newSearchState);
    }
  }, [searchState, pointTypeOptions, handleSearchStateChange]);

  return (
    <Card className="py-4 border-none gap-2">
      <CardTitle className="px-4 gap-2 flex flex-col">
        <Subtitle1 className="text-foreground">{t("filter.title")}</Subtitle1>
      </CardTitle>

      <CardContent className="px-4 flex gap-6 items-end">
        <div className="flex-1 grid grid-cols-4 gap-4 max-lg:grid-cols-2">
          <ASelect
            name="mode"
            id="control-settings-mode"
            label={t("filter.settingMode")}
            placeholder={t("filter.settingMode")}
            options={modeItems}
            value={searchState.mode}
            onChange={(value) => handleModeChange(value as ControlSettingsMode)}
            classNames={{ label: "bg-white" }}
            disabled={isExecuting}
          />
          {/* Group select */}
          <ASelect
            clearable
            name="group"
            id="control-settings-group"
            label={t("filter.group")}
            placeholder={t("filter.group")}
            options={groupOptions}
            value={searchState.groupId}
            onChange={handleGroupChange}
            classNames={{ label: "bg-white" }}
            disabled={isExecuting}
          />

          {/* Point Type select */}
          <ASelect
            autoFillValue
            id="control-settings-point-type"
            name="pointType"
            label={t("filter.pointType")}
            placeholder={t("filter.pointType")}
            options={pointTypeOptions}
            value={searchState.pointType}
            onChange={handlePointTypeChange}
            classNames={{ label: "bg-white" }}
            disabled={isExecuting}
          />

          {/* Unit select */}
          <ASelect
            id="control-settings-unit"
            name="unit"
            label={t("filter.unit")}
            placeholder={t("filter.unit")}
            options={unitOptions}
            value={searchState.unitId}
            onChange={handleUnitChange}
            classNames={{ label: "bg-white" }}
            autoFillValue
            disabled={isExecuting}
          />
        </div>
        {/* Search button */}
        <AButton
          className="min-w-[100px]"
          onClick={handleSearch}
          loading={isSearching}
          disabled={isExecuting || isGroupLoading || isPointTypeLoading || isUnitLoading}
        >
          {t("filter.search")}
        </AButton>
      </CardContent>
    </Card>
  );
};
