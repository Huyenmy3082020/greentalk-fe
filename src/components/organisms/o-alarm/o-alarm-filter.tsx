import React from "react";
import { useTranslation } from "react-i18next";

import type { AlarmFilterQuery } from "@/types";

import { AMultiSelect } from "@/components/atoms/a-multi-select";
import { ASelect, type ASelectOption } from "@/components/atoms/a-select";
import { MCardFilter } from "@/components/molecules/m-card-filter";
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
  const { t } = useTranslation("alarm");

  const [draftFilter, setDraftFilter] = React.useState<AlarmFilterQuery>(filter);

  React.useEffect(() => {
    if (open) {
      setDraftFilter(filter);
    }
  }, [open, filter]);

  const alertLevelOptions: ASelectOption[] = [
    { value: "1", label: "警報レベル 1" },
    { value: "2", label: "警報レベル 2" },
    { value: "3", label: "警報レベル 3" },
    { value: "4", label: "警報レベル 4" },
  ];

  const confirmedOptions: ASelectOption[] = [
    { value: "1", label: "未確認" },
    { value: "2", label: "確認" },
  ];

  const groups = usePointGroupQuery();

  const pointGroupOptions: ASelectOption[] = React.useMemo(() => {
    return (
      groups?.data?.map((item) => ({
        value: item.id.toString(),
        label: item.name,
      })) ?? []
    );
  }, [groups]);

  const handleApply = () => {
    onFilter(draftFilter);
  };

  const handleReset = () => {
    setDraftFilter({
      startDate: "",
      pointName: "",
      group: "",
      alertLevel: [],
      confirmed: "",
    });
  };
  const updateDraftFilter = <K extends keyof AlarmFilterQuery>(
    key: K,
    value: AlarmFilterQuery[K],
  ) => {
    setDraftFilter((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  return (
    <MCardFilter
      open={open}
      onOpenChange={onOpenChange}
      onApply={handleApply}
      onReset={handleReset}
      classNames={{ content: "grid-cols-3" }}
    >
      <ASelect
        id="group"
        label={t("group")}
        placeholder={t("group")}
        value={draftFilter.group}
        onChange={(value) => updateDraftFilter("group", value)}
        options={pointGroupOptions}
        classNames={{
          label: "bg-card",
        }}
      />
      <AMultiSelect
        id="alertLevel"
        label={t("level")}
        placeholder={t("level")}
        options={alertLevelOptions}
        selected={draftFilter.alertLevel}
        onChange={(selected) => updateDraftFilter("alertLevel", selected)}
      />
      <ASelect
        id="confirmed"
        label={t("confirmed")}
        placeholder={t("confirmed")}
        options={confirmedOptions}
        value={draftFilter.confirmed}
        onChange={(value) => updateDraftFilter("confirmed", value)}
        classNames={{
          label: "bg-card",
        }}
      />
    </MCardFilter>
  );
};
