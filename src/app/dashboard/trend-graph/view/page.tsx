"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useShallow } from "zustand/shallow";

// Mock data kept for reference/fallback — uncomment to use
// import { generateMockSeriesData, MOCK_DATA_CARDS } from "./mock";
import { SERIES_COLORS } from "./mock";

import { getFavoritePoints } from "@/components/molecules/m-popup/m-point-select-popup";
import { getRoundedTime30 } from "@/components/organisms/o-demand-graph/demand-helper";
import {
  OTrendGraphChart,
  OTrendGraphControls,
  OTrendGraphDataCards,
  type TrendSeriesConfig,
} from "@/components/organisms/o-trend-graph";
import { useDemandPointsSelectQuery } from "@/services/hooks";
import { usePointGroupQuery } from "@/services/hooks/use-point-group";
import { useTrendGraph } from "@/services/hooks/use-trend-graph";
import { usePointSelectStore, useTrendGraphStore } from "@/stores";
import { MenuId, type TrendResponse } from "@/types";

export default function TrendGraphPage() {
  const { mutate: getTrendData } = useTrendGraph();
  const [timeMode, setTimeMode] = useState<"current" | "past">("current");
  const [selectedTime, setSelectedTime] = useState("");
  const [openPointSelectPopup, setOpenPointSelectPopup] = useState(false);
  const [displayMethod, setDisplayMethod] = useState<"pointSelect" | "pointGroup">("pointSelect");
  const [selectedPointGroup, setSelectedPointGroup] = useState("");
  const [trendData, setTrendData] = useState<TrendResponse | null>(null);

  const { yGroupMode, setYGroupMode } = useTrendGraphStore(
    useShallow((state) => ({
      yGroupMode: state.yGroupMode,
      setYGroupMode: state.setYGroupMode,
    })),
  );

  const { pointsByScreen, hasInitFavoriteByScreen, addPointsByScreen } = usePointSelectStore(
    useShallow((state) => ({
      pointsByScreen: state.pointsByScreen,
      hasInitFavoriteByScreen: state.hasInitFavoriteByScreen,
      addPointsByScreen: state.addPointsByScreen,
    })),
  );
  const pointSelectedList = React.useMemo(
    () => pointsByScreen[MenuId.TREND]?.selectedPoints ?? [],
    [pointsByScreen],
  );

  const { data: favoritePointData, isLoading: isFavoriteLoading } = useDemandPointsSelectQuery({
    queryParams: { demandType: MenuId.TREND },
  });

  const activePoints = useMemo(() => {
    if (pointSelectedList && pointSelectedList.length > 0) {
      return pointSelectedList;
    }
    if (favoritePointData.length > 0) {
      return getFavoritePoints(favoritePointData);
    }
    return [];
  }, [pointSelectedList, favoritePointData]);

  useEffect(() => {
    if (
      !hasInitFavoriteByScreen[MenuId.TREND] &&
      !isFavoriteLoading &&
      favoritePointData.length > 0
    ) {
      const favoritePoints = getFavoritePoints(favoritePointData);
      addPointsByScreen(MenuId.TREND, favoritePoints);
    }
  }, [hasInitFavoriteByScreen, favoritePointData, isFavoriteLoading, addPointsByScreen]);

  const { data: pointGroups } = usePointGroupQuery();

  const pointGroupOptions = useMemo(
    () => pointGroups?.map((group) => ({ value: String(group.id), label: group.name })) || [],
    [pointGroups],
  );

  const effectivePointGroup = selectedPointGroup || pointGroupOptions[0]?.value || "";

  const timeOptions = useMemo(
    () =>
      trendData?.arrayOldCycleVal?.map((val, index) => ({
        value: val,
        label: trendData?.arrayOldCycleTxt?.[index] || val,
      })) || [],
    [trendData],
  );

  const handleTimeModeChange = useCallback(
    (newMode: "current" | "past") => {
      setTimeMode(newMode);
      if (newMode === "past") {
        const arrayOldCycleTxt = trendData?.arrayOldCycleTxt || [];
        const arrayOldCycleVal = trendData?.arrayOldCycleVal || [];
        const roundedTime = getRoundedTime30();
        const matchedIndex = arrayOldCycleTxt.findIndex((txt) => txt.includes(roundedTime));
        if (matchedIndex >= 0) {
          setSelectedTime(arrayOldCycleVal[matchedIndex]);
        } else {
          setSelectedTime(arrayOldCycleVal[0] || "");
        }
      }
    },
    [trendData],
  );

  /**
   * Transform API listPointData into TrendSeriesConfig[] for the chart.
   * Each PointData contains listPoint with {time, value} entries.
   */
  const seriesData: TrendSeriesConfig[] = useMemo(() => {
    if (!trendData?.listPointData?.length) return [];
    return trendData.listPointData.map((point, index) => ({
      name: point.pointName,
      color: point.color || SERIES_COLORS[index % SERIES_COLORS.length],
      unit: point.unitName,
      hasData: point.listPoint.length + point.listPointNA.length > 0,
      data: point.listPoint.map(
        (dp) => [new Date(dp.time).getTime(), dp.value] as [number, number | null],
      ),
      naData: point.listPointNA.map((dp) => [new Date(dp.time).getTime(), null] as [number, null]),
    }));
  }, [trendData]);

  /**
   * Transform API listPointData into data cards.
   * Shows pointName, lastValue + unitName, and color.
   */
  const dataCards = useMemo(() => {
    if (!trendData?.listPointData?.length) return [];
    return trendData.listPointData.map((point, index) => ({
      label: point.pointName,
      value: point.lastValue ? `${point.lastValue}${point.unitName}` : "---",
      color: point.color || SERIES_COLORS[index % SERIES_COLORS.length],
    }));
  }, [trendData]);

  const fetchTrendData = useCallback(() => {
    const pointIdList =
      displayMethod === "pointGroup" ? "" : activePoints.map((p) => p.pointId).join(", ");

    getTrendData(
      {
        pointIdList,
        groupId: displayMethod === "pointGroup" ? Number(effectivePointGroup) : null,
        toDate: timeMode === "past" && selectedTime ? selectedTime : "",
      },
      {
        onSuccess: (response) => {
          setTrendData(response.data);
        },
      },
    );
  }, [getTrendData, displayMethod, activePoints, effectivePointGroup, timeMode, selectedTime]);

  const isDataReady = displayMethod === "pointGroup" ? !!effectivePointGroup : !isFavoriteLoading;

  useEffect(() => {
    if (isDataReady) {
      fetchTrendData();
    }
  }, [isDataReady]); // eslint-disable-line react-hooks/exhaustive-deps

  // Poll every 60s in current mode to update chart data points
  useEffect(() => {
    if (timeMode !== "current" || !isDataReady) return;
    const intervalId = setInterval(fetchTrendData, 60 * 1000);
    return () => clearInterval(intervalId);
  }, [timeMode, isDataReady, fetchTrendData]);

  const handleDisplayClick = () => {
    fetchTrendData();
  };

  return (
    <div className="flex flex-col gap-4">
      <OTrendGraphControls
        timeMode={timeMode}
        selectedTime={selectedTime}
        timeOptions={timeOptions}
        onTimeModeChange={handleTimeModeChange}
        onTimeChange={setSelectedTime}
        onDisplayClick={handleDisplayClick}
        openPointSelectPopup={openPointSelectPopup}
        setOpenPointSelectPopup={setOpenPointSelectPopup}
        lastUpdatedDate={trendData?.lastDate.split(" ")[0]}
        lastUpdatedTime={trendData?.nowTimeTo.split(" ")[1]}
        displayMethod={displayMethod}
        onDisplayMethodChange={setDisplayMethod}
        pointGroupOptions={pointGroupOptions}
        selectedPointGroup={effectivePointGroup}
        onPointGroupChange={setSelectedPointGroup}
      />

      <OTrendGraphDataCards cards={dataCards} />

      <OTrendGraphChart
        seriesData={seriesData}
        yGroupMode={yGroupMode}
        onYGroupModeChange={setYGroupMode}
      />
    </div>
  );
}
