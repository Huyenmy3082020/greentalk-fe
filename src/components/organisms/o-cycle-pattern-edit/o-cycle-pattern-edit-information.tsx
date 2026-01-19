import { useTranslation } from "react-i18next";

import { OCyclePatternEditTable } from "./o-cycle-pattern-edit-table";

import type { CyclePatternEditForm } from "./o-cycle-pattern-edit-schema";
import type { UseFormReturn } from "react-hook-form";

import { Body2, H6 } from "@/components/atoms/a-typography";

interface Props {
  form: UseFormReturn<CyclePatternEditForm>;
}
export const OCyclePatternEditInformation = ({ form }: Props) => {
  const { t } = useTranslation("cycle-pattern-edit");

  const watchCyclePatternTimes = form.watch("cycleSurveillanceTimes");

  const totalMonitoringTimeMinutes = watchCyclePatternTimes.reduce(
    (acc, curr) => acc + curr.cycleSurveillanceTime,
    0,
  );

  return (
    <div className="space-y-2">
      <H6>{t("information.title")}</H6>
      <OCyclePatternEditTable form={form} />
      <Body2>
        {t("information.totalMonitoringTime")}{" "}
        <span className="font-bold">
          {t("unit.minuteWithValue", { value: totalMonitoringTimeMinutes })}
        </span>
      </Body2>
    </div>
  );
};
