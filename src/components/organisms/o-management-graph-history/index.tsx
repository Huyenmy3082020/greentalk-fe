"use client";

import React from "react";
import { useTranslation } from "react-i18next";
import { useShallow } from "zustand/shallow";

import { OManagementGraphHistoryHeader } from "./o-management-graph-history-header";
import { OManagementGraphHistoryStats } from "./o-management-graph-history-stats";
import { EMPTY_HISTORY_RESPONSE } from "./o-management-graph-history.constant";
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

  const chartData = React.useMemo(
    () =>
      buildManagementHistoryCharts({
        period,
        labels,
        payload: hasSelectedPoints
          ? (historyData ?? EMPTY_HISTORY_RESPONSE)
          : EMPTY_HISTORY_RESPONSE,
        requestKeys: hasSelectedPoints ? requestBody.keys : [],
      }),
    [period, labels, historyData, requestBody.keys, hasSelectedPoints],
  );

  const [lastVisibleCharts, setLastVisibleCharts] = React.useState<{
    hasAi: boolean;
    hasPi: boolean;
  }>({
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

  const hasAi = chartData.hasAi;
  const hasPi = chartData.hasPi;
  const isChartLoading = hasSelectedPoints && isLoading && !historyData;
  const shouldShowAiChart =
    hasAi || (isChartLoading && (lastVisibleCharts.hasAi || !lastVisibleCharts.hasPi));
  const shouldShowPiChart = hasPi || (isChartLoading && lastVisibleCharts.hasPi);

  const handleSetExtremes = React.useCallback(
    (target: MGHistoryChartType) =>
      function handleSetExtremes(this: Highcharts.Axis, e: Highcharts.AxisSetExtremesEventObject) {
        if (!syncRef.current || syncToggleRef.current) {
          syncToggleRef.current = false;
          return;
        }
        const otherChart =
          target === MGHistoryChart.AI ? piChartRef.current?.chart : aiChartRef.current?.chart;
        if (!otherChart || e.min === undefined || e.max === undefined) return;

        syncToggleRef.current = true;
        otherChart.xAxis[0].setExtremes(e.min, e.max);
      },
    [],
  );

  const handleResetZoom = React.useCallback(() => {
    const { min, max } = chartData.range;
    if (min === undefined || max === undefined) return;

    const aiChart = aiChartRef.current?.chart;
    const piChart = piChartRef.current?.chart;

    if (aiChart) {
      aiChart.xAxis[0].setExtremes(min, max, false);
    }

    if (piChart) {
      piChart.xAxis[0].setExtremes(min, max, false);
    }

    aiChart?.redraw();
    piChart?.redraw();
  }, [chartData.range]);

  React.useEffect(() => {
    if (zoomKey !== MGHistoryZoom.ALL) return;
    handleResetZoom();
  }, [zoomKey, handleResetZoom]);

  React.useEffect(() => {
    setZoomKey(MGHistoryZoom.ALL);
  }, [period, setZoomKey]);

  const zoomPeriods = React.useMemo(
    () => [
      {
        key: MGHistoryZoom.ALL,
        label: "All",
      },
    ],
    [],
  );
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
                key={zoomKey}
                label={t("zoom")}
                period={zoomKey}
                onPeriodChange={(value) => {
                  setZoomKey(value);
                  handleResetZoom();
                }}
                periods={zoomPeriods}
              />
            </div>
            <OManagementHistoryAiChart
              chartRef={aiChartRef}
              data={chartData.ai}
              period={period}
              onSetExtremes={handleSetExtremes(MGHistoryChart.AI)}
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
                key={zoomKey}
                label={t("zoom")}
                period={zoomKey}
                onPeriodChange={(value) => {
                  setZoomKey(value);
                  handleResetZoom();
                }}
                periods={zoomPeriods}
              />
            </div>
            <OManagementHistoryPiChart
              chartRef={piChartRef}
              data={chartData.pi}
              period={period}
              onSetExtremes={handleSetExtremes(MGHistoryChart.PI)}
              hasAi={shouldShowAiChart}
              isLoading={isChartLoading}
            />
          </CardContent>
        </Card>
      )}
    </div>
  );
};
