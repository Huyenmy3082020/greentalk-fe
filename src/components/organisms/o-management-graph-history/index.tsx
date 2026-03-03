"use client";

import React from "react";
import { useTranslation } from "react-i18next";
import { useShallow } from "zustand/shallow";

import { OManagementGraphHistoryHeader } from "./o-management-graph-history-header";
import { OManagementGraphHistoryStats } from "./o-management-graph-history-stats";
import {
  EMPTY_HISTORY_RESPONSE,
  HISTORY_ALL_RANGE_EPSILON,
} from "./o-management-graph-history.constant";
import {
  buildManagementHistoryCharts,
  buildManagementHistoryParams,
} from "./o-management-graph-history.helper";
import { OManagementHistoryAiChart } from "./o-management-history-ai-chart";
import { OManagementHistoryPiChart } from "./o-management-history-pi-chart";

import type HighchartsReact from "highcharts-react-official";

import { MTimePeriodSelector } from "@/components/molecules/m-time-period-selector";
import { Card, CardContent } from "@/components/ui/card";
import { EMPTY_SERIES } from "@/lib/constants";
import { useManagementHistoryQuery } from "@/services/hooks";
import { useMGHistoryStore } from "@/stores";
import {
  MGHistoryChart,
  MGHistoryZoom,
  MGHistorySyncMode,
  type DemandPointSelect,
  type MGHistoryChartType,
  type MGHistoryZoomType,
} from "@/types";

interface Props {
  selectedPoints: DemandPointSelect[];
}

export const OManagementGraphHistory = ({ selectedPoints }: Props) => {
  const { t } = useTranslation("management-graph");

  const { period, syncMode, zoomKey, setPeriod, setSyncMode, setZoomKey } = useMGHistoryStore(
    useShallow((state) => ({
      period: state.period,
      syncMode: state.syncMode,
      zoomKey: state.zoomKey,
      setPeriod: state.setPeriod,
      setSyncMode: state.setSyncMode,
      setZoomKey: state.setZoomKey,
    })),
  );

  const aiChartRef = React.useRef<HighchartsReact.RefObject>(null);
  const piChartRef = React.useRef<HighchartsReact.RefObject>(null);
  const syncRef = React.useRef(syncMode === MGHistorySyncMode.SYNC);
  const syncToggleRef = React.useRef(false);

  // Dùng Ref để hàm handleSetExtremes không bị phụ thuộc vào zoomKey state
  const zoomKeyRef = React.useRef(zoomKey);
  React.useEffect(() => {
    zoomKeyRef.current = zoomKey;
  }, [zoomKey]);

  const requestBody = React.useMemo(
    () => buildManagementHistoryParams(period, selectedPoints),
    [period, selectedPoints],
  );
  const hasSelectedPoints = requestBody.keys.length > 0;

  const { data: historyData, isLoading } = useManagementHistoryQuery({
    requestBody,
  });

  const labels = React.useMemo(
    () => ({
      average: t("average"),
      lostData: EMPTY_SERIES,
      pointClassAi: "Ai",
      pointClassPi: "Pi",
    }),
    [t],
  );

  const requestKeys = React.useMemo(
    () => requestBody.keys,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [JSON.stringify(requestBody.keys)],
  );

  const chartData = React.useMemo(
    () =>
      buildManagementHistoryCharts({
        period,
        labels,
        payload: hasSelectedPoints
          ? (historyData ?? EMPTY_HISTORY_RESPONSE)
          : EMPTY_HISTORY_RESPONSE,
        requestKeys: hasSelectedPoints ? requestKeys : [],
      }),
    [period, labels, historyData, requestKeys, hasSelectedPoints],
  );

  const [lastVisibleCharts, setLastVisibleCharts] = React.useState({
    hasAi: false,
    hasPi: false,
  });

  React.useEffect(() => {
    syncRef.current = syncMode === MGHistorySyncMode.SYNC;
  }, [syncMode]);

  React.useEffect(() => {
    if (!historyData) return;
    setLastVisibleCharts({
      hasAi: chartData.hasAi,
      hasPi: chartData.hasPi,
    });
  }, [historyData, chartData.hasAi, chartData.hasPi]);

  const rangeRef = React.useRef(chartData.range);
  React.useEffect(() => {
    rangeRef.current = chartData.range;
  }, [chartData.range]);

  const handleSetExtremes = React.useCallback(
    (target: MGHistoryChartType) =>
      function (this: Highcharts.Axis, e: Highcharts.AxisSetExtremesEventObject) {
        // Nếu e.trigger undefined và đang sync -> bỏ qua để tránh loop
        if (!e.trigger && syncToggleRef.current) return;

        const rangeMin = Number(rangeRef.current.min);
        const rangeMax = Number(rangeRef.current.max);
        if (!Number.isFinite(rangeMin) || !Number.isFinite(rangeMax)) return;

        const nextMin = e.min ?? rangeMin;
        const nextMax = e.max ?? rangeMax;

        // 1. Kiểm tra trạng thái Button Zoom "All"
        const isAllRange =
          Math.abs(nextMin - rangeMin) <= HISTORY_ALL_RANGE_EPSILON &&
          Math.abs(nextMax - rangeMax) <= HISTORY_ALL_RANGE_EPSILON;

        const nextZoomKey = isAllRange ? MGHistoryZoom.ALL : MGHistoryZoom.NONE;

        if (zoomKeyRef.current !== nextZoomKey) {
          setZoomKey(nextZoomKey);
        }

        // 2. Đồng bộ các Chart
        if (!syncRef.current) return;

        const otherChart =
          target === MGHistoryChart.AI ? piChartRef.current?.chart : aiChartRef.current?.chart;

        if (otherChart && e.min !== undefined && e.max !== undefined) {
          syncToggleRef.current = true;
          // Đồng bộ navigator và main axis
          otherChart.xAxis[0].setExtremes(e.min, e.max, true, false);

          requestAnimationFrame(() => {
            syncToggleRef.current = false;
          });
        }
      },
    [setZoomKey],
  );

  const handleAiSetExtremes = React.useMemo(
    () => handleSetExtremes(MGHistoryChart.AI),
    [handleSetExtremes],
  );
  const handlePiSetExtremes = React.useMemo(
    () => handleSetExtremes(MGHistoryChart.PI),
    [handleSetExtremes],
  );

  const handleResetZoom = React.useCallback(() => {
    const { min, max } = chartData.range;
    if (min === undefined || max === undefined) return;

    syncToggleRef.current = true;
    const aiChart = aiChartRef.current?.chart;
    const piChart = piChartRef.current?.chart;

    // Set extremes đồng thời cho cả 2 để mượt hơn
    aiChart?.xAxis[0].setExtremes(min, max, false);
    piChart?.xAxis[0].setExtremes(min, max, false);

    aiChart?.redraw();
    piChart?.redraw();

    requestAnimationFrame(() => {
      syncToggleRef.current = false;
    });
  }, [chartData.range]);

  // Cập nhật zoom khi đổi period
  React.useEffect(() => {
    setZoomKey(MGHistoryZoom.ALL);
  }, [period, setZoomKey]);

  const zoomPeriods = React.useMemo(() => [{ key: MGHistoryZoom.ALL, label: "All" }], []);
  const isChartLoading = hasSelectedPoints && isLoading && !historyData;

  const shouldShowAiChart =
    chartData.hasAi || (isChartLoading && (lastVisibleCharts.hasAi || !lastVisibleCharts.hasPi));
  const shouldShowPiChart = chartData.hasPi || (isChartLoading && lastVisibleCharts.hasPi);

  return (
    <div className="flex flex-col gap-4">
      <OManagementGraphHistoryHeader
        period={period}
        syncMode={syncMode}
        onChangePeriod={setPeriod}
        onChangeSyncMode={setSyncMode}
      />
      <OManagementGraphHistoryStats selectedPoints={selectedPoints} />

      {shouldShowAiChart && (
        <Card className="p-0 border-0">
          <CardContent className="p-4 flex flex-col gap-0">
            <div className="flex items-center justify-between">
              <MTimePeriodSelector<MGHistoryZoomType>
                label={t("zoom")}
                period={zoomKey}
                onPeriodChange={(value) => {
                  setZoomKey(value);
                  if (value === MGHistoryZoom.ALL) handleResetZoom();
                }}
                periods={zoomPeriods}
              />
            </div>
            <OManagementHistoryAiChart
              chartRef={aiChartRef}
              data={chartData.ai}
              period={period}
              onSetExtremes={handleAiSetExtremes}
              hasPi={shouldShowPiChart}
              isLoading={isChartLoading}
            />
          </CardContent>
        </Card>
      )}

      {shouldShowPiChart && (
        <Card className="p-0 border-0">
          <CardContent className="p-4 flex flex-col gap-0">
            <div className="flex items-center justify-between">
              <MTimePeriodSelector<MGHistoryZoomType>
                label={t("zoom")}
                period={zoomKey}
                onPeriodChange={(value) => {
                  setZoomKey(value);
                  if (value === MGHistoryZoom.ALL) handleResetZoom();
                }}
                periods={zoomPeriods}
              />
            </div>
            <OManagementHistoryPiChart
              chartRef={piChartRef}
              data={chartData.pi}
              period={period}
              onSetExtremes={handlePiSetExtremes}
              hasAi={shouldShowAiChart}
              isLoading={isChartLoading}
            />
          </CardContent>
        </Card>
      )}
    </div>
  );
};
