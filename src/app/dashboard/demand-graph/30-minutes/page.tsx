"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useShallow } from "zustand/shallow";

import { H6 } from "@/components/atoms/a-typography";
import {
  ODemandGraphChart,
  ODemandGraphControls,
  ODemandGraphInfoCards,
  ODemandGraphStatusStrip,
} from "@/components/organisms/o-demand-graph";
import {
  computeDemandSums,
  getFavoritePoints,
  getRoundedTime30,
  mergeAlertLevelArrays,
} from "@/components/organisms/o-demand-graph/demand-helper";
// [MOCK] Uncomment để dùng dữ liệu mock thay cho API:
// import { mockDemandResponse } from "@/components/organisms/o-demand-graph/demand-mock";
import { useGetFavoritePointConfig } from "@/services/hooks";
import { useDemandTimeQuery, useOldCycleDemandQuery } from "@/services/hooks/use-demand-time";
import { usePointSelectStore } from "@/stores";
import { MenuId, type DemandQueryParams, type OldCycleDemandQueryParams } from "@/types";

export default function DemandGraph30MinutesPage() {
  const [openPointSelectPopup, setOpenPointSelectPopup] = useState(false);
  const { t } = useTranslation("demand-graph");
  const [timeMode, setTimeMode] = useState<"current" | "past">("current");
  const [selectedTime, setSelectedTime] = useState("");
  const { pointsByScreen, hasInitFavoriteByScreen, addPointsByScreen } = usePointSelectStore(
    useShallow((state) => ({
      pointsByScreen: state.pointsByScreen,
      hasInitFavoriteByScreen: state.hasInitFavoriteByScreen,
      addPointsByScreen: state.addPointsByScreen,
    })),
  );
  const pointSelectedList = React.useMemo(
    () => pointsByScreen[MenuId.DEMAND_30]?.selectedPoints ?? [],
    [pointsByScreen],
  );

  const { data: favoritePointData } = useGetFavoritePointConfig({
    demandType: MenuId.DEMAND_30,
  });

  const activePoints = useMemo(() => {
    if (pointSelectedList && pointSelectedList.length > 0) {
      return pointSelectedList;
    }
    if (favoritePointData) {
      return getFavoritePoints(favoritePointData);
    }
    return [];
  }, [pointSelectedList, favoritePointData]);

  useEffect(() => {
    if (!hasInitFavoriteByScreen[MenuId.DEMAND_30] && favoritePointData) {
      const favoritePoints = getFavoritePoints(favoritePointData);
      addPointsByScreen(MenuId.DEMAND_30, favoritePoints);
    }
  }, [hasInitFavoriteByScreen, favoritePointData, addPointsByScreen]);

  const isDataReady = activePoints.length > 0;

  const queryDatetime = timeMode === "past" && selectedTime ? selectedTime : "";

  const { data: demandTime, refetch } = useDemandTimeQuery(
    {
      demandType: MenuId.DEMAND_30,
      pointIds: activePoints.map((point) => point.pointId) ?? [],
      datetime: queryDatetime,
      typeGraph: timeMode === "past" ? 1 : 0,
    } as DemandQueryParams,
    {
      refetchInterval: timeMode === "current" ? 60000 : false,
      enabled: isDataReady,
    },
  );

  const { data: oldCycleDemandTime } = useOldCycleDemandQuery(
    {
      demandType: MenuId.DEMAND_30,
      pointIds: pointSelectedList?.map((point) => point.pointId) || [],
      typeGraph: timeMode === "past" ? 1 : 0,
    } as OldCycleDemandQueryParams,
    {
      enabled: isDataReady && (pointSelectedList?.length ?? 0) > 0,
    },
  );

  const handleDisplayClick = () => {
    refetch();
  };

  const handleTimeModeChange = (newMode: "current" | "past") => {
    setTimeMode(newMode);
    if (newMode === "past") {
      const arrayOldCycleTxt = oldCycleDemandTime?.arrayOldCycleTxt || [];
      const arrayOldCycleVal = oldCycleDemandTime?.arrayOldCycleVal || [];
      const roundedTime = getRoundedTime30();
      const matchedIndex = arrayOldCycleTxt.findIndex((txt) => txt.includes(roundedTime));
      if (matchedIndex >= 0) {
        setSelectedTime(arrayOldCycleVal[matchedIndex]);
      } else {
        setSelectedTime(arrayOldCycleVal[0] || "");
      }
    }
  };

  /* eslint-disable */
  useEffect(() => {
    if (timeMode !== "past" || selectedTime) return;
    const arrayOldCycleTxt = oldCycleDemandTime?.arrayOldCycleTxt || [];
    const arrayOldCycleVal = oldCycleDemandTime?.arrayOldCycleVal || [];
    if (arrayOldCycleVal.length === 0) return;

    const roundedTime = getRoundedTime30();
    const matchedIndex = arrayOldCycleTxt.findIndex((txt) => txt.includes(roundedTime));
    if (matchedIndex >= 0) {
      setSelectedTime(arrayOldCycleVal[matchedIndex]);
    } else {
      setSelectedTime(arrayOldCycleVal[0] || "");
    }
  }, [oldCycleDemandTime, timeMode, selectedTime]);
  /* eslint-enable */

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

  const predictedDemandAlertLevel = mergedAlertLevels[mergedAlertLevels.length - 1] || 0;

  // [MOCK] Uncomment để dùng mock data, comment dòng dưới:
  // const mockData = mockDemandResponse;
  // const computedSums = useMemo(() => computeDemandSums(mockData), [mockData]);
  const computedSums = useMemo(() => computeDemandSums(demandTime), [demandTime]);

  const isCurrentInstantWarning =
    computedSums.demandAiValueSum > computedSums.demandAiDesiredValueSum;

  return (
    <div className="flex flex-col gap-4">
      {/* Info Cards */}
      <ODemandGraphInfoCards
        // duration={30}
        cycleInfo={
          demandTime
            ? {
                date: `${demandTime.demandYear}-${demandTime.demandMonth}-${demandTime.demandDay}`,
                startTime: `${demandTime.demandHourFrom}:${demandTime.demandMinuteFrom}`,
                endTime: `${demandTime.demandHourTo}:${demandTime.demandMinuteTo}`,
              }
            : undefined
        }
        metrics={
          demandTime
            ? {
                demandAnticipationValueSum: computedSums.demandAnticipationValueSum,
                demandAiValueSum: computedSums.demandAiValueSum,
                demandDesiredValueSum: computedSums.demandDesiredValueSum,
                demandAiDesiredValueSum: computedSums.demandAiDesiredValueSum,
              }
            : undefined
        }
        viewImageChangeFlag={demandTime?.viewImageChangeFlag}
        predictedDemandAlertLevel={predictedDemandAlertLevel}
        isCurrentInstantWarning={isCurrentInstantWarning}
        unit={demandTime?.arrayPointUnitBase?.[0] ?? ""}
      />

      <H6 className="text-foreground">{t("trendGraph")}</H6>

      {/* Controls */}
      <div className="bg-white p-4 rounded-lg shadow-sm">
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
      </div>

      <div className="bg-white p-4 rounded-lg shadow-sm space-y-4">
        {/* Chart Section */}
        <div className="">
          {/* Chart */}
          {/* [MOCK] Uncomment để dùng mock: data={mockData} */}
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
          unit={demandTime?.arrayPointUnitBase[0] ?? ""}
        />
      </div>
    </div>
  );
}
