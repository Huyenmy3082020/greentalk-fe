import { useTranslation } from "react-i18next";

import type { DemandPointSelect } from "@/types";

import { AButton } from "@/components/atoms/a-button";
import { ARadio, ARadioItem } from "@/components/atoms/a-radio";
import { ASelect } from "@/components/atoms/a-select/a-select";
import { Content1, H5, Subtitle1 } from "@/components/atoms/a-typography";
import { MPointSelectPopup } from "@/components/molecules/m-popup/m-point-select-popup/m-point-select-popup";
import { MSelectHour } from "@/components/molecules/m-select-hour/m-select-hour";
import { MAX_SELECTED_POINTS_TREND } from "@/lib/constants";

interface OTrendGraphControlsProps {
  timeMode: "current" | "past";
  selectedTime: string;
  timeOptions: { value: string; label: string }[];
  onTimeModeChange: (mode: "current" | "past") => void;
  onTimeChange: (value: string) => void;
  onDisplayClick: () => void;
  openPointSelectPopup: boolean;
  setOpenPointSelectPopup: (open: boolean) => void;
  onPointSelected?: (points: DemandPointSelect[]) => void;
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
  onPointSelected,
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
    <div className="flex flex-col min-[1180px]:flex-row gap-4">
      {/* Section 1: Last Updated */}
      <div className="flex flex-col justify-center px-6 py-4 border-l-4 border-l-primary gap-4 rounded-lg border border-border bg-white min-[1180px]:min-w-[25%]">
        <Subtitle1 className="text-muted-foreground font-semibold">{t("lastUpdated")}</Subtitle1>
        <div>
          <Subtitle1 className="text-foreground">{lastUpdatedDate ?? "----/--/--"}</Subtitle1>
          <H5 className="text-primary font-bold">{lastUpdatedTime ?? "--:--:--"}</H5>
        </div>
      </div>

      {/* Section 2 + 3 */}
      <div className="flex flex-col md:flex-row flex-1 rounded-lg border border-border bg-white overflow-hidden">
        {/* Section 2: Display Time */}
        <div className="flex flex-col justify-center px-6 py-4 flex-1">
          <Subtitle1 className="text-muted-foreground font-semibold mb-3">
            {t("displayTime")}
          </Subtitle1>
          <ARadio
            value={timeMode}
            onValueChange={(val) => onTimeModeChange(val as "current" | "past")}
            className="gap-2"
          >
            {/* Row 1: 現在 radio alone */}
            <div className="flex items-center gap-3">
              <ARadioItem value="current" id="timeMode-current" />
              <Content1>{t("current")}</Content1>
            </div>
            {/* Row 2: 過去 radio + time select + 表示 button */}
            <div className="flex flex-wrap items-center gap-3">
              <ARadioItem value="past" id="timeMode-past" />
              <Content1 className="">{t("past")}</Content1>
              <div className="flex items-center gap-2">
                <MSelectHour
                  label={t("time")}
                  value={selectedTime}
                  onChange={onTimeChange}
                  disabled={timeMode !== "past"}
                  size="xl"
                  className="lg:w-[192px] w-[150px]"
                  classNames={{ label: "text-left bg-white" }}
                  options={timeOptions}
                  // placeholder={t("selectTime")}
                />
                <AButton onClick={onDisplayClick} className="w-20">
                  {t("display")}
                </AButton>
              </div>
            </div>
          </ARadio>
        </div>

        {/* Divider: horizontal on mobile, vertical on md+ */}
        <div className="h-px md:h-auto md:w-px bg-border" />

        {/* Section 3: Display Method */}
        <div className="flex flex-col justify-start px-6 py-4 flex-1">
          <Subtitle1 className="text-muted-foreground font-semibold mb-3">
            {t("displayMethod")}
          </Subtitle1>
          <ARadio
            value={displayMethod}
            onValueChange={(val) => {
              onDisplayMethodChange(val as "pointSelect" | "pointGroup");
              if (val === "pointSelect") {
                setOpenPointSelectPopup(true);
              }
            }}
          >
            {/* Row 1: ポイント選択 */}
            <div
              className="flex items-center gap-3"
              onClick={() => onDisplayMethodChange("pointSelect")}
            >
              <ARadioItem value="pointSelect" id="displayMethod-pointSelect" />
              <MPointSelectPopup
                isFavorite
                open={openPointSelectPopup}
                onOpenChange={setOpenPointSelectPopup}
                onSelected={onPointSelected}
                maxPointSelected={MAX_SELECTED_POINTS_TREND}
                isCheckUnit={false}
              />
            </div>
            {/* Row 2: ポイントグループ */}
            <div className="flex items-center gap-3">
              <ARadioItem value="pointGroup" id="displayMethod-pointGroup" />
              <ASelect
                label={t("pointGroup")}
                options={pointGroupOptions}
                value={selectedPointGroup}
                onChange={(val) => {
                  onDisplayMethodChange("pointGroup");
                  onPointGroupChange?.(val);
                  onDisplayClick();
                }}
                size="md"
                className="lg:w-[200px] md:w-[220px] w-[210px]"
                classNames={{
                  label: "bg-white",
                }}
                placeholder={t("selectGroup")}
                // disabled={displayMethod !== "pointGroup"}
              />
            </div>
          </ARadio>
        </div>
      </div>
    </div>
  );
};
