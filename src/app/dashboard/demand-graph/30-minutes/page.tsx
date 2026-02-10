"use client";

import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useShallow } from "zustand/shallow";

import { Subtitle1 } from "@/components/atoms/a-typography";
import {
  ODemandGraphChart,
  ODemandGraphControls,
  ODemandGraphInfoCards,
  ODemandGraphStatusStrip,
} from "@/components/organisms/o-demand-graph";
import {
  computeDemandSums,
  getRoundedTime30,
  mergeAlertLevelArrays,
} from "@/components/organisms/o-demand-graph/demand-helper";
import { formatDateTime } from "@/lib/helpers";
import { useDemandTimeQuery, useOldCycleDemandQuery } from "@/services/hooks/use-demand-time";
import { usePointSelectStore } from "@/stores";
import { MenuId, type DemandQueryParams, type OldCycleDemandQueryParams } from "@/types";

export default function DemandGraph30MinutesPage() {
  const [openPointSelectPopup, setOpenPointSelectPopup] = useState(false);
  const { t } = useTranslation("demand-graph");
  const [timeMode, setTimeMode] = useState<"current" | "past">("current");
  const [selectedTime, setSelectedTime] = useState("");
  const pointsByScreen = usePointSelectStore(useShallow((state) => state.pointsByScreen));
  const pointSelectedList = pointsByScreen[MenuId.DEMAND_30];

  // Compute datetime based on current/past mode
  const queryDatetime = useMemo(() => {
    if (timeMode === "past" && selectedTime) {
      return selectedTime; // selectedTime is from arrayOldCycleVal (e.g., "2026-02-10 07:00:00")
    }
    return formatDateTime(new Date().toISOString(), "DISPLAY_WITH_TIME");
  }, [timeMode, selectedTime]);

  const { data: demandTime, refetch } = useDemandTimeQuery(
    {
      demandType: MenuId.DEMAND_30,
      pointIds: pointSelectedList?.map((point) => point.pointId) || [19],
      datetime: queryDatetime,
    } as DemandQueryParams,
    {
      refetchInterval: timeMode === "current" ? 60000 : false, // Auto-refetch only in current mode
    },
  );

  const { data: oldCycleDemandTime } = useOldCycleDemandQuery({
    demandType: MenuId.DEMAND_30,
    pointIds: pointSelectedList?.map((point) => point.pointId) || [19],
    typeGraph: timeMode === "past" ? 1 : 0,
  } as OldCycleDemandQueryParams);

  const handleDisplayClick = () => {
    refetch();
  };

  const handleTimeModeChange = (newMode: "current" | "past") => {
    setTimeMode(newMode);
    if (newMode === "past") {
      const arrayOldCycleTxt = oldCycleDemandTime?.arrayOldCycleTxt || [];
      const arrayOldCycleVal = oldCycleDemandTime?.arrayOldCycleVal || [];
      // Calculate the current rounded time (e.g., 10:06 → "10:00", 10:35 → "10:30")
      const roundedTime = getRoundedTime30();
      // Find matching index from the display list
      const matchedIndex = arrayOldCycleTxt.findIndex((txt) => txt.includes(roundedTime));
      // Use the corresponding value from arrayOldCycleVal, fallback to first
      if (matchedIndex >= 0) {
        setSelectedTime(arrayOldCycleVal[matchedIndex]);
      } else {
        setSelectedTime(arrayOldCycleVal[0] || "");
      }
    }
  };

  // Calculate merged alert levels for the entire cycle
  const mergedAlertLevels = useMemo(() => {
    const alertLevelArrays = [
      demandTime?.arrayAlertLevel1 || [],
      demandTime?.arrayAlertLevel2 || [],
      demandTime?.arrayAlertLevel3 || [],
      demandTime?.arrayAlertLevel4 || [],
      demandTime?.arrayAlertLevel5 || [],
    ].filter((arr) => arr.length > 0);
    return mergeAlertLevelArrays(alertLevelArrays, 30);
  }, [demandTime]);

  // Get the max alert level at the last time point (end of cycle) for predicted demand card
  const predictedDemandAlertLevel = mergedAlertLevels[mergedAlertLevels.length - 1] || 0;

  // Compute all sum values across 5 points
  const computedSums = useMemo(() => computeDemandSums(demandTime), [demandTime]);

  // Current instant warning: demandAiValueSum > demandAiDesiredValueSum
  const isCurrentInstantWarning =
    computedSums.demandAiValueSum > computedSums.demandAiDesiredValueSum;

  return (
    <div className="flex flex-col gap-6 p-6">
      {/* Info Cards */}
      <ODemandGraphInfoCards
        duration={30}
        cycleInfo={{
          date:
            demandTime?.demandYear + "-" + demandTime?.demandMonth + "-" + demandTime?.demandDay,
          startTime: demandTime?.demandHourFrom + ":" + demandTime?.demandMinuteFrom,
          endTime: demandTime?.demandHourTo + ":" + demandTime?.demandMinuteTo,
        }}
        metrics={{
          demandAnticipationValueSum: computedSums.demandAnticipationValueSum,
          demandAiValueSum: computedSums.demandAiValueSum,
          demandDesiredValueSum: computedSums.demandDesiredValueSum,
          demandAiDesiredValueSum: computedSums.demandAiDesiredValueSum,
        }}
        viewImageChangeFlag={demandTime?.viewImageChangeFlag}
        predictedDemandAlertLevel={predictedDemandAlertLevel}
        isCurrentInstantWarning={isCurrentInstantWarning}
      />

      {/* Chart Section */}
      <div className="bg-white p-6 rounded-lg shadow-sm space-y-4">
        <Subtitle1 className="text-foreground">{t("trendGraph")}</Subtitle1>

        {/* Controls */}
        <ODemandGraphControls
          timeMode={timeMode}
          selectedTime={selectedTime}
          timeOptions={
            oldCycleDemandTime?.arrayOldCycleVal?.map((val, index) => ({
              value: val,
              label: oldCycleDemandTime?.arrayOldCycleTxt?.[index] || val,
            })) || []
          }
          onTimeModeChange={handleTimeModeChange}
          onTimeChange={setSelectedTime}
          onDisplayClick={handleDisplayClick}
          setOpenPointSelectPopup={setOpenPointSelectPopup}
          openPointSelectPopup={openPointSelectPopup}
        />

        {/* Chart */}
        <ODemandGraphChart data={demandTime} duration={30} computedSums={computedSums} />
      </div>

      {/* Status Strip */}
      <ODemandGraphStatusStrip
        duration={30}
        alertLevelArrays={[
          demandTime?.arrayAlertLevel1 || [],
          demandTime?.arrayAlertLevel2 || [],
          demandTime?.arrayAlertLevel3 || [],
          demandTime?.arrayAlertLevel4 || [],
          demandTime?.arrayAlertLevel5 || [],
        ].filter((arr) => arr.length > 0)}
      />
    </div>
  );
}
