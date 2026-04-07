"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useShallow } from "zustand/shallow";

import { getFavoritePoints } from "@/components/molecules/m-popup/m-point-select-popup";
import { getRoundedTime30 } from "@/components/organisms/o-demand-graph/demand-helper";
import {
  OTrendGraphChart,
  OTrendGraphControls,
  OTrendGraphDataCards,
  type TrendDisplayMethod,
  type TrendSeriesConfig,
  type TrendTimeMode,
} from "@/components/organisms/o-trend-graph";
import { DEMAND_POINT_SELECTED_COLORS } from "@/lib/configs";
import { notification } from "@/lib/notification";
import { useDemandPointsSelectQuery } from "@/services/hooks";
import { usePointGroupQuery } from "@/services/hooks/use-point-group";
import { useTrendGraphQuery } from "@/services/hooks/use-trend-graph";
import { usePointSelectStore, useTrendGraphStore } from "@/stores";
import { MenuId } from "@/types";

export default function TrendGraphPage() {
  const [timeMode, setTimeMode] = useState<TrendTimeMode>("current");
  const [selectedTime, setSelectedTime] = useState("");
  const [openPointSelectPopup, setOpenPointSelectPopup] = useState(false);
  const [displayMethod, setDisplayMethod] = useState<TrendDisplayMethod>("pointSelect");
  const [selectedPointGroup, setSelectedPointGroup] = useState("");

  const { i18n } = useTranslation();

  const handleOpenPointSelectPopup = (open: boolean) => {
    setOpenPointSelectPopup(open);
    if (open) setDisplayMethod("pointSelect");
  };

  const { yGroupMode, setYGroupMode } = useTrendGraphStore(
    useShallow((state) => ({
      yGroupMode: state.yGroupMode,
      setYGroupMode: state.setYGroupMode,
    })),
  );

  const { pointsByScreen, hasInitFavoriteByScreen, addPointsByScreen, currentTime } =
    usePointSelectStore(
      useShallow((state) => ({
        pointsByScreen: state.pointsByScreen,
        hasInitFavoriteByScreen: state.hasInitFavoriteByScreen,
        addPointsByScreen: state.addPointsByScreen,
        currentTime: state.currentTime,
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
    if (hasInitFavoriteByScreen[MenuId.TREND]) {
      return pointSelectedList ?? [];
    }
    if (favoritePointData.length > 0) {
      return getFavoritePoints(favoritePointData);
    }
    return [];
  }, [pointSelectedList, favoritePointData, hasInitFavoriteByScreen]);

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

  const { data: pointGroups } = usePointGroupQuery({
    isGetAi: true,
  });

  const pointGroupOptions = useMemo(
    () => pointGroups?.map((group) => ({ value: String(group.id), label: group.name })) || [],
    [pointGroups],
  );

  const effectivePointGroup = selectedPointGroup || pointGroupOptions[0]?.value || "";

  const isDataReady = displayMethod === "pointGroup" ? !!effectivePointGroup : !isFavoriteLoading;

  const pointIdList =
    displayMethod === "pointGroup" ? "" : activePoints.map((p) => p.pointId).join(", ");
  const queryDatetime = timeMode === "past" && selectedTime ? selectedTime : "";

  const hasSelectedPoints = React.useMemo(() => {
    return displayMethod === "pointGroup" ? !!effectivePointGroup : activePoints.length > 0;
  }, [activePoints.length, displayMethod, effectivePointGroup]);

  const {
    data: trendData,
    refetch,
    isError,
    error,
    isLoading,
    invalidField,
  } = useTrendGraphQuery(
    currentTime,
    {
      pointIdList,
      groupId: displayMethod === "pointGroup" ? Number(effectivePointGroup) : null,
      toDate: queryDatetime,
    },
    {
      refetchInterval: timeMode === "current" ? 60 * 1000 : false,
      enabled: isDataReady,
    },
  );

  useEffect(() => {
    if (isDataReady) {
      refetch();
    }
  }, [i18n.language, isDataReady, refetch]);

  const timeOptions = useMemo(
    () =>
      trendData?.arrayOldCycleVal?.map((val, index) => ({
        value: val,
        label: trendData?.arrayOldCycleTxt?.[index] || val,
      })) || [],
    [trendData],
  );

  /**
   * Handle switching between "current" and "past" time modes.
   * When switching to "past", auto-selects the closest matching old cycle time.
   * @param newMode - The target time mode
   */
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

    /**
     * Parse API time string as UTC to avoid browser timezone offset.
     * "2026-02-27 18:00:00.0" → "2026-02-27T18:00:00Z" → UTC epoch for 18:00
     * @param timeStr - Time string from API (format: "YYYY-MM-DD HH:mm:ss.S")
     * @returns UTC timestamp in milliseconds
     */
    const parseTimeAsUTC = (timeStr: string): number =>
      new Date(timeStr.replace(" ", "T").replace(/\.0$/, "")).getTime();

    return trendData.listPointData.map((point, index) => ({
      name: point.pointName,
      color:
        point.color || DEMAND_POINT_SELECTED_COLORS[index % DEMAND_POINT_SELECTED_COLORS.length],
      unit: point.unitName,
      hasData: point.listPoint.length > 0,
      data: point.listPoint.map(
        (dp) => [parseTimeAsUTC(dp.time), dp.value] as [number, number | null],
      ),
      naData: point.listPointNA.map((dp) => [parseTimeAsUTC(dp.time), null] as [number, null]),
    }));
  }, [trendData]);

  /**
   * Transform API listPointData into data cards.
   * Shows pointName, lastValue + unitName, and color.
   */
  const dataCards = useMemo(() => {
    if (!trendData?.listPointData?.length) {
      /** Placeholder 8 cards khi chưa có data */
      if (displayMethod === "pointSelect") {
        return activePoints.map((activePoint, i) => ({
          label: activePoint.pointName,
          value: activePoint?.unitName,
          color: DEMAND_POINT_SELECTED_COLORS[i % DEMAND_POINT_SELECTED_COLORS.length],
        }));
      } else {
        return Array.from({ length: 8 }, (_, i) => ({
          label: "",
          value: "",
          color: DEMAND_POINT_SELECTED_COLORS[i % DEMAND_POINT_SELECTED_COLORS.length],
        }));
      }
    }
    return trendData.listPointData.map((point, index) => ({
      label: point.pointName,
      value: point.lastValue
        ? `${point.lastValue}${point.unitName || ""}`
        : "--- " + (point.unitName ?? ""),
      color:
        point.color || DEMAND_POINT_SELECTED_COLORS[index % DEMAND_POINT_SELECTED_COLORS.length],
    }));
  }, [trendData, activePoints, displayMethod]);

  const handleDisplayClick = () => {
    refetch();
  };

  React.useEffect(() => {
    const message = error?.response?.data?.message;
    if (isError && message) {
      notification.error(message);
    }
  }, [isError, error]);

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
        setOpenPointSelectPopup={handleOpenPointSelectPopup}
        lastUpdatedDate={trendData?.lastDate.split(" ")[0]}
        lastUpdatedTime={trendData?.nowTimeTo.split(" ")[1]}
        displayMethod={displayMethod}
        onDisplayMethodChange={setDisplayMethod}
        pointGroupOptions={pointGroupOptions}
        selectedPointGroup={effectivePointGroup}
        onPointGroupChange={setSelectedPointGroup}
      />

      {dataCards.length > 0 && <OTrendGraphDataCards cards={dataCards} />}

      <OTrendGraphChart
        seriesData={seriesData}
        yGroupMode={yGroupMode}
        onYGroupModeChange={setYGroupMode}
        dataDateFrom={trendData?.dataDateFrom ?? null}
        dataDateTo={trendData?.dataDateTo ?? null}
        hasSelectedPoints={hasSelectedPoints}
        error={error}
        isLoading={isLoading}
        invalidField={invalidField}
      />
    </div>
  );
}
