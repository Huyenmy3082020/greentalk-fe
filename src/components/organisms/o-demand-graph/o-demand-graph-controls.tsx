import { useTranslation } from "react-i18next";

import type { DemandGraphControlsProps } from "@/types/demand.types";

import { AButton } from "@/components/atoms/a-button";
import { ARadioGroup } from "@/components/atoms/a-radio-group";
import { Body2 } from "@/components/atoms/a-typography";
import { MPointSelectPopup } from "@/components/molecules/m-popup/m-point-select-popup";
import { MSelectHour } from "@/components/molecules/m-select-hour/m-select-hour";
import { MAX_SELECTED_POINTS_DEMAND60 } from "@/lib/constants";

export const ODemandGraphControls = ({
  timeMode,
  selectedTime,
  timeOptions,
  onTimeModeChange,
  onTimeChange,
  onDisplayClick,
  setOpenPointSelectPopup,
  openPointSelectPopup,
}: DemandGraphControlsProps) => {
  const { t } = useTranslation("demand-graph");

  const timeModeItems = [
    { id: "current", value: "current", label: t("current") },
    { id: "past", value: "past", label: t("past") },
  ];

  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <MPointSelectPopup
        isFavorite
        open={openPointSelectPopup}
        onOpenChange={setOpenPointSelectPopup}
        classNames={{
          trigger: "max-sm:self-start",
        }}
        maxPointSelected={MAX_SELECTED_POINTS_DEMAND60}
      />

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
          {/* <Body2 className="text-muted-foreground">{t("time")}</Body2> */}
          <MSelectHour
            label={t("time")}
            value={selectedTime}
            onChange={onTimeChange}
            disabled={timeMode !== "past"}
            size="xl"
            className="w-[192px] bg-background-secondary"
            classNames={{ label: "bg-background-secondary" }}
            options={timeOptions}
            placeholder={t("selectTime")}
          />
          <Body2 className="text-muted-foreground">{t("cycle")}</Body2>
        </div>

        <AButton onClick={onDisplayClick} className="w-20">
          {t("display")}
        </AButton>
      </div>
    </div>
  );
};
