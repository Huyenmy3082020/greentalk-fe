import React from "react";
import { useTranslation } from "react-i18next";

import type { AlarmFilterQuery } from "@/types";

import { AMultiSelect } from "@/components/atoms/a-multi-select";
import { ASelect, type ASelectOption } from "@/components/atoms/a-select";
import { MCardFilter } from "@/components/molecules/m-card-filter";
import { DEFAULT_ALARM_FILTER } from "@/components/organisms/o-alarm/alarm-filter-defaults";
import { usePointGroupQuery } from "@/services/hooks";

interface AlarmFilterProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;

  filter: AlarmFilterQuery;
  onFilter: (filter: AlarmFilterQuery) => void;
}

export const OAlarmFilter: React.FC<AlarmFilterProps> = ({
  open,
  onOpenChange,
  filter,
  onFilter,
}) => {
  const { t } = useTranslation(["alarm", "list"]);

  const [draftFilter, setDraftFilter] = React.useState<AlarmFilterQuery>(filter);

  React.useEffect(() => {
    if (open) {
      setDraftFilter(filter);
    }
  }, [open, filter]);

  const alertLevelOptions: ASelectOption[] = React.useMemo(
    () => [
      { value: "100", label: t("list:detail.alarmSettings.alarmLevel1") },
      { value: "200", label: t("list:detail.alarmSettings.alarmLevel2") },
      { value: "300", label: t("list:detail.alarmSettings.alarmLevel3") },
      { value: "400", label: t("list:detail.alarmSettings.alarmLevel4") },
    ],
    [t],
  );

  const confirmedOptions: ASelectOption[] = React.useMemo(
    () => [
      { value: "0", label: t("alarm:confirmOptions.unconfirmed") },
      { value: "1", label: t("alarm:confirmOptions.confirmed") },
    ],
    [t],
  );

  const groups = usePointGroupQuery();

  const pointGroupOptions: ASelectOption[] = React.useMemo(() => {
    return (
      groups?.data?.map((item) => ({
        value: item.id.toString(),
        label: item.name,
      })) ?? []
    );
  }, [groups?.data]);

  const handleApply = React.useCallback(() => {
    onFilter(draftFilter);
  }, [draftFilter, onFilter]);

  const handleReset = React.useCallback(() => {
    setDraftFilter(DEFAULT_ALARM_FILTER);
  }, []);

  const updateDraftFilter = React.useCallback(
    <K extends keyof AlarmFilterQuery>(key: K, value: AlarmFilterQuery[K]) => {
      setDraftFilter((prev) => ({
        ...prev,
        [key]: value,
      }));
    },
    [],
  );

  return (
    <MCardFilter
      open={open}
      onOpenChange={onOpenChange}
      onApply={handleApply}
      onReset={handleReset}
      classNames={{ content: "grid-cols-3" }}
    >
      <ASelect
        id="groupId"
        label={t("group")}
        placeholder={t("group")}
        value={draftFilter.groupId ? draftFilter.groupId.toString() : undefined}
        onChange={(value) => {
          updateDraftFilter("groupId", Number(value));
          const selectedOption = pointGroupOptions.find((option) => option.value === value);
          if (selectedOption) {
            updateDraftFilter("groupName", selectedOption.label);
          }
        }}
        options={pointGroupOptions}
        classNames={{
          label: "bg-card",
        }}
      />
      <AMultiSelect
        id="levels"
        label={t("level")}
        placeholder={t("level")}
        options={alertLevelOptions}
        showSearch={false}
        selected={draftFilter.levels.map(String)}
        onChange={(selected) => updateDraftFilter("levels", selected.map(Number))}
      />
      <ASelect
        id="confirm"
        label={t("confirmLabel")}
        placeholder={t("confirmLabel")}
        options={confirmedOptions}
        value={draftFilter.confirm !== null ? draftFilter.confirm.toString() : undefined}
        onChange={(value) => {
          updateDraftFilter("confirm", Number(value));
          updateDraftFilter(
            "confirmName",
            Number(value) === 0
              ? t("alarm:confirmOptions.unconfirmed")
              : t("alarm:confirmOptions.confirmed"),
          );
        }}
        classNames={{
          label: "bg-card",
        }}
      />
    </MCardFilter>
  );
};
