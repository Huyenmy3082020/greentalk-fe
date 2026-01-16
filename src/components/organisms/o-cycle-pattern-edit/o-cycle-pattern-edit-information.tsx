import { useTranslation } from "react-i18next";

import { OCyclePatternEditTable } from "./o-cycle-pattern-edit-table";

import { Body2, H6 } from "@/components/atoms/a-typography";

export const OCyclePatternEditInformation = () => {
  const { t } = useTranslation("cycle-pattern-edit");
  const totalMonitoringTimeMinutes = 0;

  return (
    <div className="space-y-2">
      <H6>{t("information.title")}</H6>
      <OCyclePatternEditTable />
      <Body2>
        {t("information.totalMonitoringTime")}{" "}
        <span className="font-bold">
          {t("unit.minuteWithValue", { value: totalMonitoringTimeMinutes })}
        </span>
      </Body2>
    </div>
  );
};
