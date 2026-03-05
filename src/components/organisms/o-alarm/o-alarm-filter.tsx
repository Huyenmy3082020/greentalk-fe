import React from "react";
import { useTranslation } from "react-i18next";

import type { ASelectOption } from "@/components/atoms/a-select/a-select.types";
import type { AlarmFilterQuery } from "@/types";

import { AMultiSelect } from "@/components/atoms/a-multi-select";
import { ASelect } from "@/components/atoms/a-select/a-select";
import { MCardFilter } from "@/components/molecules/m-card-filter";
// import { defaultAlarmFilter } from "@/components/organisms/o-alarm/o-alarm-filter-defaults";
import {
  getAlertLevelOptions,
  getConfirmStatusOptions,
} from "@/components/organisms/o-alarm/o-alarm-helper";
import { usePointGroupQuery } from "@/services/hooks";

interface AlarmFilterProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  draftFilter: AlarmFilterQuery;
  onDraftFilterChange: React.Dispatch<React.SetStateAction<AlarmFilterQuery>>;
  onReset: () => void;
}

export const OAlarmFilter: React.FC<AlarmFilterProps> = ({
  open,
  onOpenChange,
  draftFilter,
  onDraftFilterChange,
  onReset,
}) => {
  const { t } = useTranslation(["alarm", "list"]);

  const alertLevelOptions = React.useMemo(() => getAlertLevelOptions(t), [t]);

  const confirmedOptions = React.useMemo(() => getConfirmStatusOptions(t), [t]);

  const groups = usePointGroupQuery();

  const pointGroupOptions: ASelectOption[] = React.useMemo(() => {
    return (
      groups?.data?.map((item) => ({
        value: item.id.toString(),
        label: item.name,
      })) ?? []
    );
  }, [groups?.data]);

  const updateDraftFilter = React.useCallback(
    <K extends keyof AlarmFilterQuery>(key: K, value: AlarmFilterQuery[K]) => {
      onDraftFilterChange((prev) => ({
        ...prev,
        [key]: value,
      }));
    },
    [onDraftFilterChange],
  );

  return (
    <MCardFilter
      open={open}
      onOpenChange={onOpenChange}
      onReset={onReset}
      classNames={{ content: "grid-cols-3" }}
    >
      <ASelect
        id="groupId"
        label={t("group")}
        placeholder={t("group")}
        value={draftFilter.groupId ? draftFilter.groupId.toString() : undefined}
        onChange={(value) => {
          if (!value) {
            updateDraftFilter("groupId", null);
            updateDraftFilter("groupName", "");
            return;
          }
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
        clearable
      />
      <AMultiSelect
        id="levels"
        label={t("alarm.level")}
        placeholder={t("alarm.level")}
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
          if (!value) {
            updateDraftFilter("confirm", null);
            updateDraftFilter("confirmName", "");
            return;
          }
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
        clearable
      />
    </MCardFilter>
  );
};
