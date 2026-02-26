"use client";

import Highcharts from "highcharts/highstock";
import React from "react";
import { useTranslation } from "react-i18next";
import { useMediaQuery } from "usehooks-ts";
import { useShallow } from "zustand/shallow";

import { OManagementGraphRealtimeHeader } from "./o-management-graph-realtime-header";
import { OManagementGraphRealtimeStats } from "./o-management-graph-realtime-stats";
import {
  DEFAULT_AVERAGE_COLORS,
  DEFAULT_GRAPH_COLORS,
  DEFAULT_MANUAL_SCALE,
  DEFAULT_REFRESH_INTERVAL,
  DEFAULT_TIMING_HOURLY,
  DEFAULT_VIEW_DAYS_MONTHS,
  DEFAULT_VIEW_MONTH_YEARS,
  DEFAULT_VIEW_TIME_DAYS,
  REALTIME_MENU_ID,
  REALTIME_POINT_CLASS_AI,
  REALTIME_POINT_CLASS_PI,
} from "./o-management-graph-realtime.constants";
import {
  buildManagementGraphCharts,
  buildManagementGraphRealtimeQueryParams,
  createMockManagementGraphData,
  getZoomOptions,
  getZoomStart,
  normalizeManagementGraphRealtimeResponse,
} from "./o-management-graph-realtime.helper";
import { OManagementRealtimeAiChart } from "./o-management-realtime-ai-chart";
import { OManagementRealTimePiChart } from "./o-management-realtime-pi-chart";

import type HighchartsReact from "highcharts-react-official";

import { getFavoritePoints } from "@/components/molecules/m-popup/m-point-select-popup";
import { MTimePeriodSelector } from "@/components/molecules/m-time-period-selector";
import { Card, CardContent } from "@/components/ui/card";
import { MAX_SELECTED_POINTS_MANAGEMENT } from "@/lib/constants";
import {
  useManagementGraphRealtimeQuery,
  useGetFavoritePointConfig,
  useDemandPointsSelectQuery,
  usePointGroupQuery,
} from "@/services/hooks";
import { useMGRealTimeStore, usePointSelectStore } from "@/stores";
import {
  MGRealTimeScaleMode,
  MGSyncMode,
  MGRealTimeTickMode,
  MGRealTimeView,
  type DemandPointSelect,
  MGChart,
  type MGChartType,
} from "@/types";

// Align with legacy behavior: display/compute in local time instead of UTC.
Highcharts.setOptions({
  global: { useUTC: false } as Highcharts.GlobalOptions,
});

export const OManagementGraphRealtime = () => {
  const { t, i18n } = useTranslation("management-graph");
  const isMobile = useMediaQuery("(max-width: 640px)");
  const isPortrait = useMediaQuery("(orientation: portrait)");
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

  const menuId = REALTIME_MENU_ID;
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
    return activePoints.map((point, index) => {
      // TODO: Ensure API provides pointTypeAi/pointTypePi so classification is accurate.
      const hasAi = point.pointTypeAi !== undefined && point.pointTypeAi !== null;
      const hasPi = point.pointTypePi !== undefined && point.pointTypePi !== null;
      let pointTypeAi = point.pointTypeAi;
      let pointTypePi = point.pointTypePi;

      if (!hasAi && !hasPi) {
        pointTypeAi = index % 2 === 0 ? "1" : "0";
        pointTypePi = index % 2 === 0 ? "0" : "1";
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
      pointClassAi: REALTIME_POINT_CLASS_AI,
      pointClassPi: REALTIME_POINT_CLASS_PI,
    }),
    [t, i18n.language],
  );

  const [refreshTick, setRefreshTick] = React.useState(0);

  const realtimeQueryParams = React.useMemo(
    () =>
      buildManagementGraphRealtimeQueryParams({
        period,
        pointIds: activePoints
          .map((point) => Number(point.pointId))
          .filter((pointId) => Number.isFinite(pointId)),
        groupId: view === MGRealTimeView.GROUP ? groupId : undefined,
        timingHourly: DEFAULT_TIMING_HOURLY,
        viewTypeTimeDays: DEFAULT_VIEW_TIME_DAYS,
        viewTypeDaysMonths: DEFAULT_VIEW_DAYS_MONTHS,
        viewTypeMonthYears: DEFAULT_VIEW_MONTH_YEARS,
      }),
    [period, activePoints, view, groupId],
  );

  const { data: realtimeData, refetch: refetchRealtimeData } = useManagementGraphRealtimeQuery({
    queryParams: realtimeQueryParams,
  });

  const normalizedRealtimeData = React.useMemo(
    () =>
      normalizeManagementGraphRealtimeResponse({
        payload: realtimeData,
        period,
        fallbackPointProperties: pointProperties,
        fallbackAnalogPointProperties: analogPointProperties,
        fallbackPulsePointProperties: pulsePointProperties,
      }),
    [realtimeData, period, pointProperties, analogPointProperties, pulsePointProperties],
  );

  const shouldUseMockData = React.useMemo(
    () =>
      normalizedRealtimeData.analogData.length === 0 &&
      normalizedRealtimeData.pulseData.length === 0,
    [normalizedRealtimeData.analogData.length, normalizedRealtimeData.pulseData.length],
  );

  // Fallback mock while realtime API has no records yet.
  const mockData = React.useMemo(() => {
    return createMockManagementGraphData({
      period,
      pointProperties: normalizedRealtimeData.pointProperties,
      timingHourly: DEFAULT_TIMING_HOURLY,
      viewTypeTimeDays: DEFAULT_VIEW_TIME_DAYS,
      viewTypeDaysMonths: DEFAULT_VIEW_DAYS_MONTHS,
      viewTypeMonthYears: DEFAULT_VIEW_MONTH_YEARS,
      labels,
    });
  }, [period, normalizedRealtimeData.pointProperties, labels, refreshTick]);

  const realtimeChartSource = React.useMemo(
    () => ({
      pointProperties: normalizedRealtimeData.pointProperties,
      analogPointProperties: normalizedRealtimeData.analogPointProperties,
      pulsePointProperties: normalizedRealtimeData.pulsePointProperties,
      analogData: shouldUseMockData ? mockData.analogData : normalizedRealtimeData.analogData,
      pulseData: shouldUseMockData ? mockData.pulseData : normalizedRealtimeData.pulseData,
    }),
    [normalizedRealtimeData, shouldUseMockData, mockData],
  );

  // Build Highcharts series, axes, and ranges from raw data.
  const chartData = React.useMemo(() => {
    return buildManagementGraphCharts({
      period,
      pointProperties: realtimeChartSource.pointProperties,
      analogPointProperties: realtimeChartSource.analogPointProperties,
      pulsePointProperties: realtimeChartSource.pulsePointProperties,
      analogData: realtimeChartSource.analogData,
      pulseData: realtimeChartSource.pulseData,
      graphColors: DEFAULT_GRAPH_COLORS,
      averageColors: DEFAULT_AVERAGE_COLORS,
      timingHourly: DEFAULT_TIMING_HOURLY,
      viewTypeTimeDays: DEFAULT_VIEW_TIME_DAYS,
      viewTypeDaysMonths: DEFAULT_VIEW_DAYS_MONTHS,
      viewTypeMonthYears: DEFAULT_VIEW_MONTH_YEARS,
      yGroup: tickMode === MGRealTimeTickMode.UNIT,
      zeroFlag: scaleMode === MGRealTimeScaleMode.MANUAL,
      manualScale: DEFAULT_MANUAL_SCALE,
      labels,
    });
  }, [period, realtimeChartSource, tickMode, scaleMode, labels]);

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
  const reflowRealtimeCharts = React.useCallback(() => {
    aiChartRef.current?.chart?.reflow();
    piChartRef.current?.chart?.reflow();
  }, []);

  const forceHorizontalAi = isMobile && isPortrait;
  const forceHorizontalPi = isMobile && isPortrait;

  // Keep sync ref aligned with selected sync mode.
  React.useEffect(() => {
    syncRef.current = syncMode === MGSyncMode.SYNC;
  }, [syncMode]);

  React.useEffect(() => {
    if (!isMobile) return;
    requestAnimationFrame(reflowRealtimeCharts);
  }, [isMobile, isPortrait, reflowRealtimeCharts]);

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

  const handleSelectPointView = () => {
    setView(MGRealTimeView.POINT);
    setRefreshTick((prev) => prev + 1);
  };

  const handleChangeGroupId = (value?: string) => {
    setGroupId(value);
    setView(MGRealTimeView.GROUP);
  };

  const handleUpdateGroup = () => {
    setView(MGRealTimeView.GROUP);
    setRefreshTick((prev) => prev + 1);
    groupPointsQuery.onRefetch();
    refetchRealtimeData();
  };

  // Auto refresh: re-fetch group points (if needed) and rebuild chart data.
  React.useEffect(() => {
    const intervalId = window.setInterval(() => {
      setRefreshTick((prev) => prev + 1);
      if (view === MGRealTimeView.GROUP) {
        groupPointsQuery.onRefetch();
      }
      refetchRealtimeData();
    }, DEFAULT_REFRESH_INTERVAL * 1000);

    return () => window.clearInterval(intervalId);
  }, [view, groupPointsQuery.onRefetch, refetchRealtimeData]);

  // Sync x-axis range between Ai/Pi charts (when sync mode is enabled).
  const handleSetExtremes = React.useCallback(
    (target: MGChartType) => (e: Highcharts.AxisSetExtremesEventObject) => {
      if (!syncRef.current || syncToggleRef.current) {
        syncToggleRef.current = false;
        return;
      }
      const otherChart =
        target === MGChart.AI ? piChartRef.current?.chart : aiChartRef.current?.chart;
      if (!otherChart || e.min === undefined || e.max === undefined) return;
      syncToggleRef.current = true;
      otherChart.xAxis[0].setExtremes(e.min, e.max);
    },
    [],
  );

  return (
    <div className="flex flex-col gap-4">
      <OManagementGraphRealtimeHeader
        view={view}
        groupId={groupId}
        groupOptions={groupOptions}
        isLoadingGroups={isLoadingGroups}
        period={period}
        syncMode={syncMode}
        onChangeView={setView}
        onSelectPointView={handleSelectPointView}
        onChangeGroupId={handleChangeGroupId}
        onUpdateGroup={handleUpdateGroup}
        onChangePeriod={setPeriod}
        onChangeSyncMode={setSyncMode}
      />

      <OManagementGraphRealtimeStats
        activePoints={activePoints}
        scaleMode={scaleMode}
        tickMode={tickMode}
        onChangeScaleMode={setScaleMode}
        onChangeTickMode={setTickMode}
      />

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
                <OManagementRealtimeAiChart
                  chartRef={aiChartRef}
                  data={chartData.ai}
                  period={period}
                  hasPi={chartData.hasPi}
                  tickMode={tickMode}
                  onSetExtremes={handleSetExtremes(MGChart.AI)}
                  forceHorizontal={forceHorizontalAi}
                />
              )}
              {chartData.hasPi && (
                <OManagementRealTimePiChart
                  chartRef={piChartRef}
                  data={chartData.pi}
                  period={period}
                  hasAi={chartData.hasAi}
                  onSetExtremes={handleSetExtremes(MGChart.PI)}
                  forceHorizontal={forceHorizontalPi}
                />
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
