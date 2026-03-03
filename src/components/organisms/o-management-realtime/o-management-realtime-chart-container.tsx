import React from "react";
import { useTranslation } from "react-i18next";
import { useShallow } from "zustand/shallow";

import { OManagementRealtimeAiChart } from "./o-management-realtime-ai-chart";
import { getZoomOptions } from "./o-management-realtime-chart.helper";
import { OManagementRealtimePiChart } from "./o-management-realtime-pi-chart";

import type { HighchartsReactRefObject } from "@highcharts/react";
import type Highcharts from "highcharts/highstock";

import { useMGRealTimeStore } from "@/stores";
import {
  MGRealTimeChart,
  MGRealTimeSyncMode,
  MGRealTimeZoom,
  type MGRealTimeChartOutput,
  type MGRealTimeChartType,
  type MGRealTimeZoomOption,
} from "@/types";

type Props = {
  chartOutput: MGRealTimeChartOutput | null;
  isLoading?: boolean;
};

type ZoomApplyTrigger = "zoom-button" | "period-change" | "initial-load" | "language-change";

type PendingZoomApplyState = {
  zoomKey: string;
  trigger: ZoomApplyTrigger;
};

/**
 * Calculate lower bound from a zoom option and max timestamp.
 */
const getZoomRangeMin = (max: number, option: MGRealTimeZoomOption): number => {
  const target = new Date(max);

  if (option.type === MGRealTimeZoom.MINUTE) {
    target.setMinutes(target.getMinutes() - option.count);
    return target.getTime();
  }
  if (option.type === MGRealTimeZoom.DAY) {
    target.setDate(target.getDate() - option.count);
    return target.getTime();
  }
  if (option.type === MGRealTimeZoom.WEEK) {
    target.setDate(target.getDate() - option.count * 7);
    return target.getTime();
  }
  if (option.type === MGRealTimeZoom.MONTH) {
    target.setMonth(target.getMonth() - option.count);
    return target.getTime();
  }

  target.setFullYear(target.getFullYear() - option.count);
  return target.getTime();
};

/**
 * Coordinate AI/PI charts and keep zoom + sync behavior consistent.
 */
export const OManagementRealtimeChartContainer = ({ chartOutput, isLoading }: Props) => {
  const { t, i18n } = useTranslation("management-graph");
  const aiChartRef = React.useRef<HighchartsReactRefObject | null>(null);
  const piChartRef = React.useRef<HighchartsReactRefObject | null>(null);
  const syncRef = React.useRef(true);
  const syncToggleRef = React.useRef(false);
  const pendingZoomApplyRef = React.useRef<PendingZoomApplyState | null>(null);
  const previousPeriodRef = React.useRef<string | null>(null);
  const previousLanguageRef = React.useRef<string | null>(null);
  const pendingLanguageDataReflowRef = React.useRef(false);
  const hadChartOutputRef = React.useRef(false);

  const { period, syncMode, zoomKey, tickMode, setZoomKey } = useMGRealTimeStore(
    useShallow((state) => ({
      period: state.period,
      syncMode: state.syncMode,
      zoomKey: state.zoomKey,
      tickMode: state.tickMode,
      setZoomKey: state.setZoomKey,
    })),
  );

  const hasAi = Boolean(chartOutput?.hasAi);
  const hasPi = Boolean(chartOutput?.hasPi);
  const [lastVisibleCharts, setLastVisibleCharts] = React.useState<{
    hasAi: boolean;
    hasPi: boolean;
  }>({
    hasAi: false,
    hasPi: false,
  });
  const shouldShowAiChart =
    hasAi ||
    (Boolean(isLoading) && !chartOutput && (lastVisibleCharts.hasAi || !lastVisibleCharts.hasPi));
  const shouldShowPiChart =
    hasPi || (Boolean(isLoading) && !chartOutput && lastVisibleCharts.hasPi);

  React.useEffect(() => {
    syncRef.current = syncMode === MGRealTimeSyncMode.SYNC;
  }, [syncMode]);

  React.useEffect(() => {
    if (!chartOutput) return;
    setLastVisibleCharts({
      hasAi: chartOutput.hasAi,
      hasPi: chartOutput.hasPi,
    });
  }, [chartOutput]);

  const zoomLabels = React.useMemo(
    () => ({
      twelveHours: t("zoom12Hours"),
      oneDay: t("zoom1Day"),
      oneWeek: t("zoom1Week"),
      oneMonth: t("zoom1Month"),
      threeMonths: t("zoom3Months"),
      halfYear: t("zoomHalfYear"),
      oneYear: t("zoom1Year"),
      threeYears: t("zoom3Years"),
    }),
    [t],
  );

  const zoomOptions = React.useMemo(() => getZoomOptions(period, zoomLabels), [period, zoomLabels]);
  const zoomSelectorLabel = t("zoom");

  const reflowRealtimeCharts = React.useCallback(() => {
    aiChartRef.current?.chart?.reflow();
    piChartRef.current?.chart?.reflow();
  }, []);

  /**
   * Apply zoom preset to active chart and mirror to peer chart in unsynced mode.
   */
  const applyZoomByKey = React.useCallback(
    (nextZoomKey: string, trigger: ZoomApplyTrigger = "zoom-button"): boolean => {
      if (zoomOptions.length === 0) return false;

      const option = zoomOptions.find((zoom) => zoom.key === nextZoomKey) ?? zoomOptions[0];
      const aiChart = aiChartRef.current?.chart;
      const piChart = piChartRef.current?.chart;
      if ((hasAi && !aiChart) || (hasPi && !piChart)) return false;

      const primaryChart = aiChart ?? piChart;
      if (!primaryChart) return false;

      const xAxis = primaryChart.xAxis[0] as Highcharts.Axis & {
        dataMin?: number;
        dataMax?: number;
      };

      const rangeMin = Number(chartOutput?.xRange.min ?? xAxis.dataMin ?? xAxis.min);
      const rangeMax = Number(chartOutput?.xRange.max ?? xAxis.dataMax ?? xAxis.max ?? Date.now());
      if (!Number.isFinite(rangeMin) || !Number.isFinite(rangeMax) || rangeMin >= rangeMax) {
        return false;
      }

      const maxValue = rangeMax;
      let minValue = getZoomRangeMin(maxValue, option);
      minValue = Number.isFinite(minValue) ? Math.max(rangeMin, minValue) : Number.NaN;
      if (minValue >= maxValue) minValue = rangeMin;

      if (!Number.isFinite(minValue) || !Number.isFinite(maxValue) || minValue >= maxValue) {
        return false;
      }

      if (zoomKey !== option.key) {
        setZoomKey(option.key);
      }

      primaryChart.xAxis[0].setExtremes(minValue, maxValue, true, false, {
        trigger,
        zoomKey: option.key,
      } as unknown as Highcharts.AxisSetExtremesEventObject);

      if (!syncRef.current) {
        const secondaryChart = primaryChart === aiChart ? piChart : aiChart;
        secondaryChart?.xAxis[0].setExtremes(minValue, maxValue, true, false, {
          trigger: `${trigger}-peer`,
          zoomKey: option.key,
        } as unknown as Highcharts.AxisSetExtremesEventObject);
      }

      return true;
    },
    [
      chartOutput?.xRange.max,
      chartOutput?.xRange.min,
      hasAi,
      hasPi,
      setZoomKey,
      zoomKey,
      zoomOptions,
    ],
  );

  /**
   * Run delayed zoom request when chart instance becomes available.
   */
  const flushPendingZoomApply = React.useCallback(
    (phase: "load" | "redraw") => {
      if (phase !== "load") return;

      const pending = pendingZoomApplyRef.current;
      if (!pending) return;

      const applied = applyZoomByKey(pending.zoomKey, pending.trigger);
      if (applied) pendingZoomApplyRef.current = null;
    },
    [applyZoomByKey],
  );

  const requestZoomApply = React.useCallback(
    (nextZoomKey: string, trigger: ZoomApplyTrigger) => {
      pendingZoomApplyRef.current = { zoomKey: nextZoomKey, trigger };
      const applied = applyZoomByKey(nextZoomKey, trigger);
      if (applied) pendingZoomApplyRef.current = null;
    },
    [applyZoomByKey],
  );

  const handleAiChartLifecycle = React.useCallback(
    (phase: "load" | "redraw") => {
      flushPendingZoomApply(phase);
    },
    [flushPendingZoomApply],
  );

  const handlePiChartLifecycle = React.useCallback(
    (phase: "load" | "redraw") => {
      flushPendingZoomApply(phase);
    },
    [flushPendingZoomApply],
  );

  React.useEffect(() => {
    if (zoomOptions.length === 0) return;
    const exists = zoomOptions.some((option) => option.key === zoomKey);
    if (exists) return;

    setZoomKey(zoomOptions[0]?.key ?? "0");
  }, [setZoomKey, zoomKey, zoomOptions]);

  React.useEffect(() => {
    const previousPeriod = previousPeriodRef.current;
    previousPeriodRef.current = period;
    if (previousPeriod === null) return;
    if (previousPeriod === period) return;
    if (!chartOutput) return;

    requestZoomApply(zoomKey, "period-change");
  }, [chartOutput, period, requestZoomApply, zoomKey]);

  React.useEffect(() => {
    const hasChartOutput = Boolean(chartOutput);
    if (hasChartOutput && !hadChartOutputRef.current) {
      requestZoomApply(zoomKey, "initial-load");
    }
    hadChartOutputRef.current = hasChartOutput;
  }, [chartOutput, requestZoomApply, zoomKey]);

  React.useEffect(() => {
    const language = i18n.resolvedLanguage ?? i18n.language;

    if (previousLanguageRef.current === null) {
      previousLanguageRef.current = language;
      return;
    }

    if (previousLanguageRef.current === language) return;
    previousLanguageRef.current = language;
    pendingLanguageDataReflowRef.current = true;

    if (chartOutput) {
      requestZoomApply(zoomKey, "language-change");
    }

    let frame1: number | null = null;
    let frame2: number | null = null;

    if (typeof window !== "undefined") {
      frame1 = window.requestAnimationFrame(() => {
        reflowRealtimeCharts();
        frame2 = window.requestAnimationFrame(() => {
          reflowRealtimeCharts();
        });
      });
    }

    return () => {
      if (typeof window === "undefined") return;
      if (frame1 !== null) window.cancelAnimationFrame(frame1);
      if (frame2 !== null) window.cancelAnimationFrame(frame2);
    };
  }, [
    chartOutput,
    i18n.language,
    i18n.resolvedLanguage,
    reflowRealtimeCharts,
    requestZoomApply,
    zoomKey,
  ]);

  React.useEffect(() => {
    if (!chartOutput || !pendingLanguageDataReflowRef.current) return;
    pendingLanguageDataReflowRef.current = false;

    if (typeof window === "undefined") {
      reflowRealtimeCharts();
      return;
    }

    let frame1: number | null = null;
    let frame2: number | null = null;

    frame1 = window.requestAnimationFrame(() => {
      reflowRealtimeCharts();
      frame2 = window.requestAnimationFrame(() => {
        reflowRealtimeCharts();
      });
    });

    return () => {
      if (frame1 !== null) window.cancelAnimationFrame(frame1);
      if (frame2 !== null) window.cancelAnimationFrame(frame2);
    };
  }, [chartOutput, reflowRealtimeCharts]);

  /**
   * Sync x-axis extremes to the opposite chart when sync mode is active.
   */
  const handleSetExtremes = React.useCallback(
    (target: MGRealTimeChartType) => (event: Highcharts.AxisSetExtremesEventObject) => {
      if (!syncRef.current || syncToggleRef.current) {
        syncToggleRef.current = false;
        return;
      }

      const otherChart =
        target === MGRealTimeChart.AI ? piChartRef.current?.chart : aiChartRef.current?.chart;
      if (!otherChart || event.min === undefined || event.max === undefined) return;

      syncToggleRef.current = true;
      otherChart.xAxis[0].setExtremes(event.min, event.max, true, false, {
        trigger: "sync-peer",
      } as unknown as Highcharts.AxisSetExtremesEventObject);
    },
    [],
  );

  const handleAiSetExtremes = React.useMemo(
    () => handleSetExtremes(MGRealTimeChart.AI),
    [handleSetExtremes],
  );
  const handlePiSetExtremes = React.useMemo(
    () => handleSetExtremes(MGRealTimeChart.PI),
    [handleSetExtremes],
  );

  const handleZoomChange = React.useCallback(
    (nextZoomKey: string) => {
      applyZoomByKey(nextZoomKey);
    },
    [applyZoomByKey],
  );

  return (
    <div className="flex flex-col gap-4">
      {shouldShowAiChart && (
        <OManagementRealtimeAiChart
          chartRef={aiChartRef}
          data={chartOutput?.ai ?? { series: [], yAxis: [], units: [] }}
          period={period}
          tickMode={tickMode}
          hasPi={shouldShowPiChart}
          isLoading={isLoading}
          onSetExtremes={handleAiSetExtremes}
          zoomLabel={zoomSelectorLabel}
          zoomOptions={zoomOptions}
          zoomKey={zoomKey}
          onZoomChange={handleZoomChange}
          onChartLifecycle={handleAiChartLifecycle}
        />
      )}

      {shouldShowPiChart && (
        <OManagementRealtimePiChart
          chartRef={piChartRef}
          data={chartOutput?.pi ?? { series: [], yAxis: [], units: [] }}
          period={period}
          hasAi={shouldShowAiChart}
          isLoading={isLoading}
          onSetExtremes={handlePiSetExtremes}
          zoomLabel={zoomSelectorLabel}
          zoomOptions={zoomOptions}
          zoomKey={zoomKey}
          onZoomChange={handleZoomChange}
          onChartLifecycle={handlePiChartLifecycle}
        />
      )}
    </div>
  );
};
