"use client";

import Highcharts from "highcharts/highstock";
import React from "react";
import { useTranslation } from "react-i18next";
import { useShallow } from "zustand/shallow";

import { ORealtimeAiChart } from "../o-management-graph-chart/o-realtime-ai-chart";
import { ORealTimePiChart } from "../o-management-graph-chart/o-realtime-pi-chart";

import {
  buildManagementGraphCharts,
  createMockManagementGraphData,
  DEFAULT_AVERAGE_COLORS,
  DEFAULT_GRAPH_COLORS,
  getZoomOptions,
  getZoomStart,
} from "./o-management-graph-realtime.helper";

import type HighchartsReact from "highcharts-react-official";

import { AButton } from "@/components/atoms/a-button";
import { ARadioGroup } from "@/components/atoms/a-radio-group";
import { ASelect } from "@/components/atoms/a-select";
import { AStat } from "@/components/atoms/a-stat/a-stat";
import { MPointSelectPopup } from "@/components/molecules/m-popup/m-point-select-popup";
import { MTimePeriodSelector } from "@/components/molecules/m-time-period-selector";
import { Card, CardContent } from "@/components/ui/card";
import { EMPTY_DATA, MAX_SELECTED_POINTS_MANAGEMENT } from "@/lib/constants";
import { cn } from "@/lib/utils";
import {
  useGetFavoritePointConfig,
  useDemandPointsSelectQuery,
  usePointGroupQuery,
} from "@/services/hooks";
import { useMGRealTimeStore, usePointSelectStore } from "@/stores";
import {
  MenuId,
  MGPeriod,
  MGRealTimeScaleMode,
  MGSyncMode,
  MGRealTimeTickMode,
  MGRealTimeView,
  type DemandPointSelect,
  type MGPeriodType,
  type MGRealTimeScaleModeType,
  type MGSyncModeType,
  type MGRealTimeTickModeType,
  type MGRealTimeViewType,
} from "@/types";

const DEFAULT_TIMING_HOURLY = 30;
const DEFAULT_VIEW_TIME_DAYS = 7;
const DEFAULT_VIEW_DAYS_MONTHS = 100;
const DEFAULT_VIEW_MONTH_YEARS = 36;
// TODO: Replace defaults with backend configuration values when available.
const DEFAULT_MANUAL_SCALE = 0;
const DEFAULT_REFRESH_INTERVAL = 60;

// Align with legacy behavior: display/compute in local time instead of UTC.
Highcharts.setOptions({
  global: { useUTC: false } as Highcharts.GlobalOptions,
});

const getFavoritePoints = (points?: DemandPointSelect[]) => {
  if (!points) return [];
  return points.filter((point) => point.isFavorite);
};

export const OManagementGraphRealtime = () => {
  const { t, i18n } = useTranslation("management-graph");
  const {
    view,
    period,
    groupId,
    syncMode,
    scaleMode,
    tickMode,
    zoomKey,
    setView,
    setPeriod,
    setGroupId,
    setSyncMode,
    setScaleMode,
    setTickMode,
    setZoomKey,
  } = useMGRealTimeStore(
    useShallow((state) => ({
      view: state.view,
      period: state.period,
      groupId: state.groupId,
      syncMode: state.syncMode,
      scaleMode: state.scaleMode,
      tickMode: state.tickMode,
      zoomKey: state.zoomKey,
      setView: state.setView,
      setPeriod: state.setPeriod,
      setGroupId: state.setGroupId,
      setSyncMode: state.setSyncMode,
      setScaleMode: state.setScaleMode,
      setTickMode: state.setTickMode,
      setZoomKey: state.setZoomKey,
    })),
  );

  const menuId = MenuId.PERFORMANCE;
  const { pointsByScreen, hasInitFavoriteByScreen, addPointsByScreen, initScreen } =
    usePointSelectStore(
      useShallow((state) => ({
        pointsByScreen: state.pointsByScreen,
        hasInitFavoriteByScreen: state.hasInitFavoriteByScreen,
        addPointsByScreen: state.addPointsByScreen,
        initScreen: state.initScreen,
      })),
    );

  const selectedPoints = React.useMemo(
    () => pointsByScreen[menuId]?.selectedPoints ?? [],
    [menuId, pointsByScreen],
  );

  const { data: favoritePointData } = useGetFavoritePointConfig({
    demandType: menuId,
  });

  React.useEffect(() => {
    initScreen(menuId);
  }, [menuId, initScreen]);

  React.useEffect(() => {
    if (!hasInitFavoriteByScreen[menuId] && favoritePointData) {
      addPointsByScreen(menuId, getFavoritePoints(favoritePointData));
    }
  }, [menuId, hasInitFavoriteByScreen, favoritePointData, addPointsByScreen]);

  const { data: pointGroups, isLoading: isLoadingGroups } = usePointGroupQuery();

  const groupOptions = React.useMemo(() => {
    if (!pointGroups || pointGroups.length === 0) return [];
    return pointGroups.map((group) => ({
      value: String(group.id ?? ""),
      label: group.name ?? "",
    }));
  }, [pointGroups]);

  const groupIdNumber = groupId ? Number(groupId) : undefined;
  // When viewing by group, fetch points for that group (max 5 used for charts).
  const groupPointsQuery = useDemandPointsSelectQuery({
    queryParams: { demandType: menuId, groupId: groupIdNumber },
    options: {
      enabled: view === MGRealTimeView.GROUP && !!groupIdNumber,
    },
  });

  const [groupPoints, setGroupPoints] = React.useState<DemandPointSelect[]>([]);

  // Keep group points in sync with selected group.
  React.useEffect(() => {
    if (view !== MGRealTimeView.GROUP) return;
    if (!groupIdNumber) {
      setGroupPoints([]);
      return;
    }
    if (!groupPointsQuery.data) {
      setGroupPoints([]);
      return;
    }

    setGroupPoints(groupPointsQuery.data.slice(0, MAX_SELECTED_POINTS_MANAGEMENT));
  }, [view, groupIdNumber, groupPointsQuery.data]);

  // Source of truth for current points used in charts.
  const activePoints = view === MGRealTimeView.GROUP ? groupPoints : selectedPoints;

  // Normalize point type flags into the legacy-compatible shape.
  const pointProperties = React.useMemo(() => {
    return activePoints.map((point) => {
      // TODO: Ensure API provides pointTypeAi/pointTypePi so classification is accurate.
      const hasAi = point.pointTypeAi !== undefined && point.pointTypeAi !== null;
      const hasPi = point.pointTypePi !== undefined && point.pointTypePi !== null;
      let pointTypeAi = point.pointTypeAi;
      let pointTypePi = point.pointTypePi;

      if (!hasAi && !hasPi) {
        pointTypeAi = "1";
        pointTypePi = "0";
      }

      return {
        pointId: point.pointId,
        pointName: point.pointName,
        pointTypeAi: String(pointTypeAi ?? ""),
        pointTypePi: String(pointTypePi ?? ""),
      };
    });
  }, [activePoints]);

  // Unit name mapping for Ai/Pi series (legacy logic expects separate arrays).
  const analogPointProperties = React.useMemo(
    () =>
      activePoints.map((point) => ({
        pointId: point.pointId,
        unitName: point.unitName ?? "",
      })),
    [activePoints],
  );

  const pulsePointProperties = analogPointProperties;

  const labels = React.useMemo(
    () => ({
      average: t("average"),
      lostData: t("lostData"),
      pointClassAi: "Ai",
      pointClassPi: "Pi",
    }),
    [t, i18n.language],
  );

  const viewTypeTimeDays = DEFAULT_VIEW_TIME_DAYS;
  const viewTypeDaysMonths = DEFAULT_VIEW_DAYS_MONTHS;
  const viewTypeMonthYears = DEFAULT_VIEW_MONTH_YEARS;
  const [refreshTick, setRefreshTick] = React.useState(0);

  // Temporary data source until realtime API is available.
  const mockData = React.useMemo(() => {
    // TODO: Replace mock data with management-graph realtime API response once available.
    return createMockManagementGraphData({
      period,
      pointProperties,
      timingHourly: DEFAULT_TIMING_HOURLY,
      viewTypeTimeDays,
      viewTypeDaysMonths,
      viewTypeMonthYears,
      labels,
    });
  }, [
    period,
    pointProperties,
    labels,
    viewTypeTimeDays,
    viewTypeDaysMonths,
    viewTypeMonthYears,
    refreshTick,
  ]);

  // Build Highcharts series, axes, and ranges from raw data.
  const chartData = React.useMemo(() => {
    return buildManagementGraphCharts({
      period,
      pointProperties,
      analogPointProperties,
      pulsePointProperties,
      analogData: mockData.analogData,
      pulseData: mockData.pulseData,
      graphColors: DEFAULT_GRAPH_COLORS,
      averageColors: DEFAULT_AVERAGE_COLORS,
      timingHourly: DEFAULT_TIMING_HOURLY,
      viewTypeTimeDays,
      viewTypeDaysMonths,
      viewTypeMonthYears,
      yGroup: tickMode === MGRealTimeTickMode.UNIT,
      zeroFlag: scaleMode === MGRealTimeScaleMode.MANUAL,
      manualScale: DEFAULT_MANUAL_SCALE,
      labels,
    });
  }, [
    period,
    pointProperties,
    analogPointProperties,
    pulsePointProperties,
    mockData,
    tickMode,
    scaleMode,
    labels,
    viewTypeTimeDays,
    viewTypeDaysMonths,
    viewTypeMonthYears,
  ]);

  const zoomOptions = React.useMemo(
    () =>
      getZoomOptions(period, {
        twelveHours: t("zoom12Hours"),
        oneDay: t("zoom1Day"),
        oneWeek: t("zoom1Week"),
        oneMonth: t("zoom1Month"),
        threeMonths: t("zoom3Months"),
        halfYear: t("zoomHalfYear"),
        oneYear: t("zoom1Year"),
        threeYears: t("zoom3Years"),
      }),
    [period, t, i18n.language],
  );

  // Default zoom per period (legacy behavior resets zoom when period changes).
  React.useEffect(() => {
    setZoomKey(zoomOptions[0]?.key ?? "0");
  }, [period, zoomOptions, setZoomKey]);

  const currentZoom = React.useMemo(
    () => zoomOptions.find((option) => option.key === zoomKey),
    [zoomOptions, zoomKey],
  );

  const aiChartRef = React.useRef<HighchartsReact.RefObject>(null);
  const piChartRef = React.useRef<HighchartsReact.RefObject>(null);

  const syncRef = React.useRef(syncMode === MGSyncMode.SYNC);
  const syncToggleRef = React.useRef(false);

  // Keep sync ref aligned with selected sync mode.
  React.useEffect(() => {
    syncRef.current = syncMode === MGSyncMode.SYNC;
  }, [syncMode]);

  // Apply zoom window to chart(s) when zoom option changes.
  React.useEffect(() => {
    if (!currentZoom || !chartData.range.max) return;
    const start = getZoomStart(chartData.range.max, currentZoom);

    const aiChart = aiChartRef.current?.chart;
    const piChart = piChartRef.current?.chart;

    if (syncMode === MGSyncMode.SYNC) {
      aiChart?.xAxis[0].setExtremes(start, chartData.range.max);
      return;
    }

    if (aiChart) {
      aiChart.xAxis[0].setExtremes(start, chartData.range.max, false);
    }
    if (piChart) {
      piChart.xAxis[0].setExtremes(start, chartData.range.max, false);
    }

    aiChart?.redraw();
    piChart?.redraw();
  }, [currentZoom, chartData.range.max, syncMode]);

  const zoomPeriods = React.useMemo(
    () =>
      zoomOptions.map((option) => ({
        key: option.key,
        label: option.label,
      })),
    [zoomOptions],
  );

  const zoomLabel = t("zoom");

  const syncOptions = React.useMemo(
    () => [
      { value: MGSyncMode.SYNC, label: t("sync") },
      { value: MGSyncMode.UNSYNC, label: t("unsync") },
    ],
    [t, i18n.language],
  );

  const scaleOptions = React.useMemo(
    () => [
      { value: MGRealTimeScaleMode.AUTO, label: t("scaleAuto") },
      { value: MGRealTimeScaleMode.MANUAL, label: t("scaleManual") },
    ],
    [t, i18n.language],
  );

  const tickOptions = React.useMemo(
    () => [
      { value: MGRealTimeTickMode.POINT, label: t("axisPoint") },
      { value: MGRealTimeTickMode.UNIT, label: t("axisUnit") },
    ],
    [t, i18n.language],
  );

  const handleChangeView = (value: string) => {
    setView(value as MGRealTimeViewType);
  };

  const handleChangePeriod = (value: MGPeriodType) => {
    setPeriod(value);
  };

  const handleUpdateGroup = () => {
    setView(MGRealTimeView.GROUP);
    setRefreshTick((prev) => prev + 1);
    groupPointsQuery.onRefetch();
  };

  // Auto refresh: re-fetch group points (if needed) and rebuild chart data.
  React.useEffect(() => {
    const intervalId = window.setInterval(() => {
      setRefreshTick((prev) => prev + 1);
      if (view === MGRealTimeView.GROUP) {
        groupPointsQuery.onRefetch();
      }
    }, DEFAULT_REFRESH_INTERVAL * 1000);

    return () => window.clearInterval(intervalId);
  }, [view, groupPointsQuery.onRefetch]);

  // Sync x-axis range between Ai/Pi charts (when sync mode is enabled).
  const handleSetExtremes = React.useCallback(
    (target: "ai" | "pi") =>
      function (this: Highcharts.Axis, e: Highcharts.AxisSetExtremesEventObject) {
        if (!syncRef.current || syncToggleRef.current) {
          syncToggleRef.current = false;
          return;
        }
        const otherChart = target === "ai" ? piChartRef.current?.chart : aiChartRef.current?.chart;
        if (!otherChart || e.min === undefined || e.max === undefined) return;
        syncToggleRef.current = true;
        otherChart.xAxis[0].setExtremes(e.min, e.max);
      },
    [],
  );

  const summaryCards = React.useMemo(() => {
    const items = activePoints.slice(0, MAX_SELECTED_POINTS_MANAGEMENT);
    const fallback = Array.from({
      length: Math.max(0, MAX_SELECTED_POINTS_MANAGEMENT - items.length),
    }).map(() => null);
    return [...items, ...fallback];
  }, [activePoints]);

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <Card className="border-0 py-4">
          <CardContent className="px-4">
            <ARadioGroup
              value={view}
              onValueChange={handleChangeView}
              items={[
                {
                  id: MGRealTimeView.POINT,
                  value: MGRealTimeView.POINT,
                  renderItem: () => (
                    <MPointSelectPopup
                      maxPointSelected={MAX_SELECTED_POINTS_MANAGEMENT}
                      onSelected={() => {
                        setView(MGRealTimeView.POINT);
                        setRefreshTick((prev) => prev + 1);
                      }}
                    />
                  ),
                },
                {
                  id: MGRealTimeView.GROUP,
                  value: MGRealTimeView.GROUP,
                  renderItem: () => (
                    <div className="flex-1 flex items-end gap-4">
                      <ASelect
                        label={t("pointGroup")}
                        placeholder={t("pointGroup")}
                        options={groupOptions}
                        value={groupId}
                        onChange={(value) => {
                          setGroupId(value ? String(value) : undefined);
                          setView(MGRealTimeView.GROUP);
                        }}
                        disabled={isLoadingGroups}
                        className="bg-white"
                      />
                      <AButton onClick={handleUpdateGroup}>
                        {t("button.update", { ns: "common" })}
                      </AButton>
                    </div>
                  ),
                },
              ]}
              classNames={{
                item: "gap-4",
              }}
            />
          </CardContent>
        </Card>

        <Card className="border-0 py-4">
          <CardContent className="px-4 flex flex-col gap-4">
            <MTimePeriodSelector<MGPeriodType>
              label={t("displayType")}
              period={period}
              onPeriodChange={handleChangePeriod}
              periods={[
                {
                  key: MGPeriod.TIME,
                  label: t("time"),
                },
                {
                  key: MGPeriod.DAY,
                  label: t("day"),
                },
                {
                  key: MGPeriod.MONTH,
                  label: t("month"),
                },
              ]}
            />
            <ASelect
              label={t("periodSelect")}
              options={syncOptions}
              value={syncMode}
              onChange={(value) => setSyncMode(value as MGSyncModeType)}
            />
          </CardContent>
        </Card>
      </div>
      <Card className="p-4 border-none">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
          {summaryCards.map((point, index) => (
            <AStat
              label={point?.pointName ?? EMPTY_DATA}
              value={point?.unitName}
              key={index}
              className={cn(
                "border border-gray-200 bg-slate-50 rounded-lg p-2 flex items-center gap-4",
                !point && "opacity-50",
              )}
              lineColor={DEFAULT_GRAPH_COLORS[index % DEFAULT_GRAPH_COLORS.length]}
              classNames={{
                label: "text-slate-400",
              }}
            />
          ))}
        </div>

        <div className="bg-slate-50 rounded-xl px-4 py-3 flex flex-col md:flex-row gap-4">
          <ASelect
            label={t("scale")}
            options={scaleOptions}
            value={scaleMode}
            onChange={(value) => setScaleMode(value as MGRealTimeScaleModeType)}
            className="bg-slate-50"
            classNames={{
              label: "bg-slate-50!",
            }}
          />
          <ASelect
            label={t("axisTick")}
            options={tickOptions}
            value={tickMode}
            onChange={(value) => setTickMode(value as MGRealTimeTickModeType)}
            className="bg-slate-50"
            classNames={{
              label: "bg-slate-50!",
            }}
          />
        </div>
      </Card>

      <Card className="border-0 p-0">
        <CardContent className="p-4 flex flex-col gap-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <MTimePeriodSelector<string>
              key={period}
              label={zoomLabel}
              period={zoomKey}
              onPeriodChange={(value) => setZoomKey(String(value))}
              periods={zoomPeriods}
            />
          </div>

          {activePoints.length === 0 ? (
            <div className="py-16 text-center text-muted-foreground">{t("empty")}</div>
          ) : (
            <div className="flex flex-col gap-6">
              {chartData.hasAi && (
                <ORealtimeAiChart
                  chartRef={aiChartRef}
                  data={chartData.ai}
                  hasPi={chartData.hasPi}
                  tickMode={tickMode}
                  onSetExtremes={handleSetExtremes("ai")}
                />
              )}
              {chartData.hasPi && (
                <ORealTimePiChart
                  chartRef={piChartRef}
                  data={chartData.pi}
                  hasAi={chartData.hasAi}
                  onSetExtremes={handleSetExtremes("pi")}
                />
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
