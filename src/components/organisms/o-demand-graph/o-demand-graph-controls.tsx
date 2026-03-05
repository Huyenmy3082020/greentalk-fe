import { useTranslation } from "react-i18next";

import type { DemandGraphControlsProps } from "@/types/demand.types";

import { AButton } from "@/components/atoms/a-button";
import { ARadioGroup } from "@/components/atoms/a-radio-group";
import { Body1, Content1 } from "@/components/atoms/a-typography";
import { MPointSelectPopup } from "@/components/molecules/m-popup/m-point-select-popup/m-point-select-popup";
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
        isCheckUnit
      />

      <div className="h-10 border-l border-border lg:block hidden" />

      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2">
          <Content1 className="text-foreground">{t("displayTime")}</Content1>
          <ARadioGroup
            value={timeMode}
            onValueChange={(val) => onTimeModeChange?.(val as "current" | "past")}
            items={timeModeItems}
            variant="horizontal"
            classNames={{
              item: "text-foreground",
            }}
          />
        </div>

        <div className="flex items-center gap-2">
          <MSelectHour
            label={t("time")}
            value={selectedTime}
            onChange={onTimeChange}
            disabled={timeMode !== "past"}
            size="xl"
            className="w-[192px] text-foreground *:data-[slot=select-value]:mx-0"
            classNames={{
              label: `!text-secondary-foreground ${timeMode !== "past" ? "" : "bg-white"}`,
            }}
            options={timeOptions}
            // placeholder={t("selectTime")}
          />
          <Body1 className="text-foreground w-full">{t("cycle")}</Body1>
        </div>

        <AButton onClick={onDisplayClick} className="w-20">
          {t("display")}
        </AButton>
      </div>
    </div>
  );
};
