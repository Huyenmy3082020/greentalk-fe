"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useShallow } from "zustand/shallow";

import { H6 } from "@/components/atoms/a-typography";
import { getFavoritePoints } from "@/components/molecules/m-popup/m-point-select-popup";
import {
  ODemandGraphChart,
  ODemandGraphControls,
  ODemandGraphInfoCards,
  ODemandGraphStatusStrip,
} from "@/components/organisms/o-demand-graph";
import {
  computeAlertLevelSums,
  computeDemandSumsFiltered,
  getRoundedTime30,
  mergeAlertLevelArrays,
} from "@/components/organisms/o-demand-graph/demand-helper";
import { useDemandPointsSelectQuery } from "@/services/hooks";
import { useDemandTimeQuery, useOldCycleDemandQuery } from "@/services/hooks/use-demand-time";
import { usePointSelectStore } from "@/stores";
import { MenuId, type DemandQueryParams, type OldCycleDemandQueryParams } from "@/types";

export default function DemandGraph30MinutesPage() {
  const [openPointSelectPopup, setOpenPointSelectPopup] = useState(false);
  const { t } = useTranslation("demand-graph");
  const [timeMode, setTimeMode] = useState<"current" | "past">("current");
  const [selectedTime, setSelectedTime] = useState("");
  const [plotArea, setPlotArea] = useState<{ plotLeft: number; plotWidth: number } | null>(null);
  /** Trạng thái hiển thị từng điểm (giống aryGraphVisiblePi trong code JS gốc) */
  const [visiblePoints, setVisiblePoints] = useState<boolean[]>([]);

  const handlePlotAreaChange = useCallback((plotLeft: number, plotWidth: number) => {
    setPlotArea({ plotLeft, plotWidth });
  }, []);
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

  const { data: favoritePointData, isLoading: isFavoriteLoading } = useDemandPointsSelectQuery({
    queryParams: { demandType: MenuId.DEMAND_30 },
  });

  const activePoints = useMemo(() => {
    // Once the store has been initialized, only use the store's selected points
    if (hasInitFavoriteByScreen[MenuId.DEMAND_30]) {
      return pointSelectedList;
    }
    // Before init, fall back to favorite points from API
    if (favoritePointData.length > 0) {
      return getFavoritePoints(favoritePointData);
    }
    return [];
  }, [pointSelectedList, favoritePointData, hasInitFavoriteByScreen]);

  useEffect(() => {
    if (
      !hasInitFavoriteByScreen[MenuId.DEMAND_30] &&
      !isFavoriteLoading &&
      favoritePointData.length > 0
    ) {
      const favoritePoints = getFavoritePoints(favoritePointData);
      addPointsByScreen(MenuId.DEMAND_30, favoritePoints);
    }
  }, [hasInitFavoriteByScreen, favoritePointData, isFavoriteLoading, addPointsByScreen]);

  const isDataReady = !isFavoriteLoading;

  const queryDatetime = timeMode === "past" && selectedTime ? selectedTime : "";

  const { data: demandTime, refetch } = useDemandTimeQuery(
    {
      demandType: MenuId.DEMAND_30,
      pointIds: activePoints.map((point) => point.pointId) ?? [],
      datetime: queryDatetime,
      typeGraph: timeMode === "past" ? 1 : 0,
    } as DemandQueryParams,
    {
      refetchInterval: timeMode === "current" ? 15000 : false,
      enabled: isDataReady,
    },
  );

  const { data: oldCycleDemandTime } = useOldCycleDemandQuery(
    {
      demandType: MenuId.DEMAND_30,
      pointIds: activePoints.map((point) => point.pointId) || [],
      typeGraph: timeMode === "past" ? 1 : 0,
    } as OldCycleDemandQueryParams,
    {
      enabled: isDataReady,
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

  const predictedDemandAlertLevel = mergedAlertLevels?.[mergedAlertLevels.length - 1] || 0;

  // Khởi tạo visiblePoints khi data thay đổi (tất cả bật mặc định)
  useEffect(() => {
    const pointCount = demandTime?.arrayPointName?.length ?? 0;
    if (pointCount > 0) {
      setVisiblePoints((prev) =>
        prev.length === pointCount ? prev : Array(pointCount).fill(true),
      );
    }
  }, [demandTime?.arrayPointName?.length]);

  // [MOCK] Uncomment để dùng mock data, comment dòng dưới:
  // const mockData = mockDemandResponse;
  // const computedSums = useMemo(() => computeDemandSumsFiltered(mockData, visiblePoints), [mockData, visiblePoints]);
  const computedSums = useMemo(
    () => computeDemandSumsFiltered(demandTime, visiblePoints),
    [demandTime, visiblePoints],
  );

  const isCurrentInstantWarning =
    computedSums.demandAiValueSum !== null &&
    computedSums.demandAiDesiredValueSum !== null &&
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
        <div
          style={{
            visibility: activePoints.length > 0 ? "visible" : "hidden",
          }}
        >
          {/* Chart */}
          {/* [MOCK] Uncomment để dùng mock: data={mockData} */}
          <ODemandGraphChart
            data={demandTime}
            duration={30}
            computedSums={computedSums}
            visiblePoints={visiblePoints}
            onPlotAreaChange={handlePlotAreaChange}
            onVisiblePointsChange={setVisiblePoints}
          />
        </div>
        {/* Status Strip */}
        <ODemandGraphStatusStrip
          duration={30}
          plotLeft={plotArea?.plotLeft}
          hasData={visiblePoints.some((v) => v) && !!demandTime}
          alertLevelArrays={[
            demandTime?.arrayAlertLevel1 || [],
            demandTime?.arrayAlertLevel2 || [],
            demandTime?.arrayAlertLevel3 || [],
            demandTime?.arrayAlertLevel4 || [],
            demandTime?.arrayAlertLevel5 || [],
          ].filter((arr) => arr.length > 0)}
          alertLevelSums={computeAlertLevelSums(demandTime)}
          unit={demandTime?.arrayPointUnitBase?.[0] ?? ""}
        />
      </div>
    </div>
  );
}
