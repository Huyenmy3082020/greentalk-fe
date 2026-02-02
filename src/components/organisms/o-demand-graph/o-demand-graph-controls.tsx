import { useTranslation } from "react-i18next";

import type { DemandGraphControlsProps } from "./o-demand-graph.types";

import { AButton } from "@/components/atoms/a-button";
import { ARadioGroup } from "@/components/atoms/a-radio-group";
import { ASelect } from "@/components/atoms/a-select";
import { Body2 } from "@/components/atoms/a-typography";

export const ODemandGraphControls = ({
  timeMode,
  selectedTime,
  timeOptions,
  onTimeModeChange,
  onTimeChange,
  onDisplayClick,
  onPointSelectClick,
}: DemandGraphControlsProps) => {
  const { t } = useTranslation("demand-graph");

  const timeModeItems = [
    { id: "current", value: "current", label: t("current") },
    { id: "past", value: "past", label: t("past") },
  ];

  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <AButton onClick={onPointSelectClick}>{t("pointSelect")}</AButton>

      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2">
          <Body2 className="text-muted-foreground">{t("displayTime")}</Body2>
          <ARadioGroup
            value={timeMode}
            onValueChange={(val) => onTimeModeChange?.(val as "current" | "past")}
            items={timeModeItems}
            variant="horizontal"
          />
        </div>

        <div className="flex items-center gap-2">
          <Body2 className="text-muted-foreground">{t("time")}</Body2>
          <div className="w-32">
            <ASelect
              value={selectedTime}
              onChange={onTimeChange}
              options={timeOptions}
              placeholder={t("selectTime")}
            />
          </div>
          <Body2 className="text-muted-foreground">{t("cycle")}</Body2>
        </div>

        <AButton onClick={onDisplayClick} className="w-20">
          {t("display")}
        </AButton>
      </div>
    </div>
  );
};
