"use client";

import React from "react";
import { useTranslation } from "react-i18next";
import { useShallow } from "zustand/shallow";

import { OGraphHistoryAiChart, OGraphHistoryPiChart } from "../o-management-graph-chart";

import { OManagementGraphHistoryHeader } from "./o-management-graph-history-header";
import { OManagementGraphHistoryStats } from "./o-management-graph-history-stats";
import {
  buildManagementHistoryCharts,
  buildManagementHistoryParams,
} from "./o-management-graph-history.helper";

import type Highcharts from "highcharts/highstock";
import type HighchartsReact from "highcharts-react-official";

import { MTimePeriodSelector } from "@/components/molecules/m-time-period-selector";
import { Card, CardContent } from "@/components/ui/card";
import { EMPTY_SERIES } from "@/lib/constants";
import { useManagementHistoryQuery } from "@/services/hooks";
import { useMGHistoryStore } from "@/stores";
import {
  MGHistoryZoom,
  MGSyncMode,
  MGRealTimeTickMode,
  type MGHistoryResponse,
  type MGHistoryZoomType,
  type DemandPointSelect,
} from "@/types";

const EMPTY_HISTORY_RESPONSE: MGHistoryResponse = {
  pointProperty: [],
  analogPointProperty: [],
  pulsePointProperty: [],
  analogDataHourly: [],
  analogDataDaily: [],
  analogDataMonthly: [],
  pulseDataHourly: [],
  pulseDataDaily: [],
  pulseDataMonthly: [],
};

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
  const syncRef = React.useRef(syncMode === MGSyncMode.SYNC);
  const syncToggleRef = React.useRef(false);

  const requestBody = React.useMemo(
    () => buildManagementHistoryParams(period, selectedPoints),
    [period, selectedPoints],
  );

  const { data: historyData } = useManagementHistoryQuery({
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
        payload: historyData ?? EMPTY_HISTORY_RESPONSE,
        requestKeys: requestBody.keys,
      }),
    [period, labels, historyData, requestBody.keys],
  );

  console.log("chartData", chartData);
  React.useEffect(() => {
    syncRef.current = syncMode === MGSyncMode.SYNC;
  }, [syncMode]);

  const handleSetExtremes = React.useCallback(
    (target: "ai" | "pi") =>
      function handleSetExtremes(this: Highcharts.Axis, e: Highcharts.AxisSetExtremesEventObject) {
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

      {chartData.hasAi && (
        <Card className="p-0 border-0">
          <CardContent className="p-4 flex flex-col gap-4">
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

            <OGraphHistoryAiChart
              chartRef={aiChartRef}
              data={chartData.ai}
              hasPi={chartData.hasPi}
              period={period}
              tickMode={MGRealTimeTickMode.POINT}
              onSetExtremes={handleSetExtremes("ai")}
            />
          </CardContent>
        </Card>
      )}

      {chartData.hasPi && (
        <Card className="p-0 border-0">
          <CardContent className="p-4 flex flex-col gap-4">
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

            <OGraphHistoryPiChart
              chartRef={piChartRef}
              data={chartData.pi}
              hasAi={chartData.hasAi}
              period={period}
              onSetExtremes={handleSetExtremes("pi")}
            />
          </CardContent>
        </Card>
      )}
    </div>
  );
};
