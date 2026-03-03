import React from "react";
import { useTranslation } from "react-i18next";
import { useShallow } from "zustand/shallow";

import {
  EMPTY_HISTORY_RESPONSE,
  HISTORY_ALL_RANGE_EPSILON,
} from "./o-management-graph-history.constant";
import {
  buildManagementHistoryCharts,
  buildManagementHistoryParams,
} from "./o-management-graph-history.helper";

import type HighchartsReact from "highcharts-react-official";

import { EMPTY_SERIES } from "@/lib/constants";
import { useManagementHistoryQuery } from "@/services/hooks";
import { useMGHistoryStore } from "@/stores";
import {
  MGHistoryChart,
  MGHistoryZoom,
  MGHistorySyncMode,
  type MGHistoryChartType,
  type MGHistoryZoomType,
  type DemandPointSelect,
  type MGHistoryPeriodType,
  type MGHistorySyncModeType,
} from "@/types";

interface Props {
  selectedPoints: DemandPointSelect[];
}
export const useManagementHistory = ({ selectedPoints }: Props) => {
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

  const handleChangePeriod = React.useCallback(
    (period: MGHistoryPeriodType) => {
      setPeriod(period);
    },
    [setPeriod],
  );

  const handleChangeSyncMode = React.useCallback(
    (mode: MGHistorySyncModeType) => {
      setSyncMode(mode);
    },
    [setSyncMode],
  );

  const aiChartRef = React.useRef<HighchartsReact.RefObject>(null);
  const piChartRef = React.useRef<HighchartsReact.RefObject>(null);
  const syncRef = React.useRef(syncMode === MGHistorySyncMode.SYNC);
  const syncToggleRef = React.useRef(false);
  const [aiZoomKey, setAiZoomKey] = React.useState<MGHistoryZoomType>(zoomKey);
  const [piZoomKey, setPiZoomKey] = React.useState<MGHistoryZoomType>(zoomKey);
  const aiZoomKeyRef = React.useRef(aiZoomKey);
  const piZoomKeyRef = React.useRef(piZoomKey);

  React.useEffect(() => {
    aiZoomKeyRef.current = aiZoomKey;
  }, [aiZoomKey]);
  React.useEffect(() => {
    piZoomKeyRef.current = piZoomKey;
  }, [piZoomKey]);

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
  console.log("chartData", chartData);

  const [lastVisibleCharts, setLastVisibleCharts] = React.useState({
    hasAi: false,
    hasPi: false,
  });

  React.useEffect(() => {
    syncRef.current = syncMode === MGHistorySyncMode.SYNC;
    if (syncMode === MGHistorySyncMode.SYNC) {
      setAiZoomKey(zoomKey);
      setPiZoomKey(zoomKey);
    }
  }, [syncMode, zoomKey]);

  React.useEffect(() => {
    if (!historyData) return;
    setLastVisibleCharts({
      hasAi: chartData.hasAi,
      hasPi: chartData.hasPi,
    });
  }, [historyData, chartData.hasAi, chartData.hasPi]);

  const aiRangeRef = React.useRef(chartData.ai.xRange);
  React.useEffect(() => {
    aiRangeRef.current = chartData.ai.xRange;
  }, [chartData.ai.xRange]);

  const piRangeRef = React.useRef(chartData.pi.xRange);
  React.useEffect(() => {
    piRangeRef.current = chartData.pi.xRange;
  }, [chartData.pi.xRange]);

  const getRangeByTarget = React.useCallback(
    (target: MGHistoryChartType) =>
      target === MGHistoryChart.AI ? aiRangeRef.current : piRangeRef.current,
    [],
  );

  const getZoomKeyByTarget = React.useCallback(
    (target: MGHistoryChartType) =>
      target === MGHistoryChart.AI ? aiZoomKeyRef.current : piZoomKeyRef.current,
    [],
  );

  const applyZoomKey = React.useCallback(
    (target: MGHistoryChartType, nextZoomKey: MGHistoryZoomType) => {
      if (syncRef.current) {
        if (aiZoomKeyRef.current !== nextZoomKey) setAiZoomKey(nextZoomKey);
        if (piZoomKeyRef.current !== nextZoomKey) setPiZoomKey(nextZoomKey);
      } else if (target === MGHistoryChart.AI) {
        if (aiZoomKeyRef.current !== nextZoomKey) setAiZoomKey(nextZoomKey);
      } else if (piZoomKeyRef.current !== nextZoomKey) {
        setPiZoomKey(nextZoomKey);
      }

      setZoomKey(nextZoomKey);
    },
    [setZoomKey],
  );

  const handleSetExtremes = React.useCallback(
    (target: MGHistoryChartType) =>
      function (this: Highcharts.Axis, e: Highcharts.AxisSetExtremesEventObject) {
        // Nếu e.trigger undefined và đang sync -> bỏ qua để tránh loop
        if (!e.trigger && syncToggleRef.current) return;

        const targetRange = getRangeByTarget(target);
        const rangeMin = Number(targetRange.min);
        const rangeMax = Number(targetRange.max);
        if (!Number.isFinite(rangeMin) || !Number.isFinite(rangeMax)) return;

        const nextMin = e.min ?? rangeMin;
        const nextMax = e.max ?? rangeMax;

        // 1. Kiểm tra trạng thái Button Zoom "All"
        const isAllRange =
          Math.abs(nextMin - rangeMin) <= HISTORY_ALL_RANGE_EPSILON &&
          Math.abs(nextMax - rangeMax) <= HISTORY_ALL_RANGE_EPSILON;

        const nextZoomKey = isAllRange ? MGHistoryZoom.ALL : MGHistoryZoom.NONE;

        if (getZoomKeyByTarget(target) !== nextZoomKey) {
          applyZoomKey(target, nextZoomKey);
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
    [getRangeByTarget, getZoomKeyByTarget, applyZoomKey],
  );

  const handleAiSetExtremes = React.useMemo(
    () => handleSetExtremes(MGHistoryChart.AI),
    [handleSetExtremes],
  );
  const handlePiSetExtremes = React.useMemo(
    () => handleSetExtremes(MGHistoryChart.PI),
    [handleSetExtremes],
  );

  const handleResetZoom = React.useCallback(
    (target: MGHistoryChartType) => {
      const { min, max } = getRangeByTarget(target);
      if (min === undefined || max === undefined) return;

      syncToggleRef.current = true;
      const aiChart = aiChartRef.current?.chart;
      const piChart = piChartRef.current?.chart;
      const targetChart = target === MGHistoryChart.AI ? aiChart : piChart;
      const otherChart = target === MGHistoryChart.AI ? piChart : aiChart;

      targetChart?.xAxis[0].setExtremes(min, max, false);
      targetChart?.redraw();

      if (syncRef.current) {
        otherChart?.xAxis[0].setExtremes(min, max, false);
        otherChart?.redraw();
      }

      requestAnimationFrame(() => {
        syncToggleRef.current = false;
      });
    },
    [getRangeByTarget],
  );

  const handleZoomChange = React.useCallback(
    (target: MGHistoryChartType) => (value: MGHistoryZoomType) => {
      applyZoomKey(target, value);
      if (value === MGHistoryZoom.ALL) handleResetZoom(target);
    },
    [applyZoomKey, handleResetZoom],
  );

  const handleAiZoomChange = React.useMemo(
    () => handleZoomChange(MGHistoryChart.AI),
    [handleZoomChange],
  );
  const handlePiZoomChange = React.useMemo(
    () => handleZoomChange(MGHistoryChart.PI),
    [handleZoomChange],
  );

  // Cập nhật zoom khi đổi period
  React.useEffect(() => {
    setAiZoomKey(MGHistoryZoom.ALL);
    setPiZoomKey(MGHistoryZoom.ALL);
    setZoomKey(MGHistoryZoom.ALL);
  }, [period, setZoomKey]);

  const zoomPeriods = React.useMemo(() => [{ key: MGHistoryZoom.ALL, label: "All" }], []);
  const isChartLoading = hasSelectedPoints && isLoading && !historyData;

  const shouldShowAiChart =
    chartData.hasAi || (isChartLoading && (lastVisibleCharts.hasAi || !lastVisibleCharts.hasPi));
  const shouldShowPiChart = chartData.hasPi || (isChartLoading && lastVisibleCharts.hasPi);

  return {
    // Chart data
    chartData,
    isChartLoading,

    // Period & sync controls
    period,
    syncMode,
    handleChangePeriod,
    handleChangeSyncMode,

    // Zoom controls
    aiZoomKey,
    piZoomKey,
    zoomPeriods,
    handleAiZoomChange,
    handlePiZoomChange,

    // Chart visibility
    shouldShowAiChart,
    shouldShowPiChart,

    // Chart refs
    aiChartRef,
    piChartRef,

    // Chart event handlers
    handleAiSetExtremes,
    handlePiSetExtremes,
  };
};
