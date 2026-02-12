import { useTranslation } from "react-i18next";

import { AButton } from "@/components/atoms/a-button";
import { ASelect } from "@/components/atoms/a-select/a-select";
import { Body2, H5, Subtitle1 } from "@/components/atoms/a-typography";
import { MPointSelectPopup } from "@/components/molecules/m-popup/m-point-select-popup";
import { MSelectHour } from "@/components/molecules/m-select-hour/m-select-hour";

interface OTrendGraphControlsProps {
  timeMode: "current" | "past";
  selectedTime: string;
  timeOptions: { value: string; label: string }[];
  onTimeModeChange: (mode: "current" | "past") => void;
  onTimeChange: (value: string) => void;
  onDisplayClick: () => void;
  openPointSelectPopup: boolean;
  setOpenPointSelectPopup: (open: boolean) => void;
  lastUpdatedDate?: string;
  lastUpdatedTime?: string;
  /** "pointSelect" | "pointGroup" display method */
  displayMethod: "pointSelect" | "pointGroup";
  onDisplayMethodChange: (method: "pointSelect" | "pointGroup") => void;
  pointGroupOptions?: { value: string; label: string }[];
  selectedPointGroup?: string;
  onPointGroupChange?: (value: string) => void;
}

export const OTrendGraphControls = ({
  timeMode,
  selectedTime,
  timeOptions,
  onTimeModeChange,
  onTimeChange,
  onDisplayClick,
  openPointSelectPopup,
  setOpenPointSelectPopup,
  lastUpdatedDate,
  lastUpdatedTime,
  displayMethod,
  onDisplayMethodChange,
  pointGroupOptions = [],
  selectedPointGroup,
  onPointGroupChange,
}: OTrendGraphControlsProps) => {
  const { t } = useTranslation("trend-graph");

  return (
    <div className="flex rounded-lg border border-border bg-white overflow-hidden">
      {/* Section 1: Last Updated */}
      <div className="flex flex-col justify-center px-6 py-4 border-l-4 border-l-primary min-w-[200px]">
        <Subtitle1 className="text-muted-foreground font-semibold mb-1">
          {t("lastUpdated")}
        </Subtitle1>
        <Body2 className="text-foreground">{lastUpdatedDate ?? "----/--/--"}</Body2>
        <H5 className="text-primary font-bold">{lastUpdatedTime ?? "--:--:--"}</H5>
      </div>

      {/* Divider */}
      <div className="w-px bg-border" />

      {/* Section 2: Display Time */}
      <div className="flex flex-col justify-center px-6 py-4 flex-1">
        <Subtitle1 className="text-muted-foreground font-semibold mb-3">
          {t("displayTime")}
        </Subtitle1>
        <div className="flex flex-col gap-2">
          {/* Row 1: 現在 radio alone */}
          <div className="flex items-center gap-3">
            <input
              type="radio"
              name="timeMode"
              checked={timeMode === "current"}
              onChange={() => onTimeModeChange("current")}
              className="accent-primary w-4 h-4"
            />
            <Body2>{t("current")}</Body2>
          </div>
          {/* Row 2: 過去 radio + time select + 表示 button */}
          <div className="flex items-center gap-3">
            <input
              type="radio"
              name="timeMode"
              checked={timeMode === "past"}
              onChange={() => onTimeModeChange("past")}
              className="accent-primary w-4 h-4"
            />
            <Body2>{t("past")}</Body2>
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
            <AButton onClick={onDisplayClick} className="w-20">
              {t("display")}
            </AButton>
          </div>
        </div>
      </div>

      {/* Divider */}
      <div className="w-px bg-border" />

      {/* Section 3: Display Method */}
      <div className="flex flex-col justify-center px-6 py-4 min-w-[280px]">
        <Subtitle1 className="text-muted-foreground font-semibold mb-3">
          {t("displayMethod")}
        </Subtitle1>
        <div className="flex flex-col gap-3">
          {/* Row 1: ポイント選択 */}
          <div className="flex items-center gap-3">
            <input
              type="radio"
              name="displayMethod"
              checked={displayMethod === "pointSelect"}
              onChange={() => onDisplayMethodChange("pointSelect")}
              className="accent-primary w-4 h-4"
            />
            <MPointSelectPopup
              isFavorite
              open={openPointSelectPopup}
              onOpenChange={setOpenPointSelectPopup}
              maxPointSelected={8}
            />
          </div>
          {/* Row 2: ポイントグループ */}
          <div className="flex items-center gap-3">
            <input
              type="radio"
              name="displayMethod"
              checked={displayMethod === "pointGroup"}
              onChange={() => onDisplayMethodChange("pointGroup")}
              className="accent-primary w-4 h-4"
            />
            <ASelect
              label={t("pointGroup")}
              options={pointGroupOptions}
              value={selectedPointGroup}
              onChange={(val) => onPointGroupChange?.(val)}
              size="md"
              className="w-[200px]"
              placeholder={t("selectGroup")}
              disabled={displayMethod !== "pointGroup"}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
