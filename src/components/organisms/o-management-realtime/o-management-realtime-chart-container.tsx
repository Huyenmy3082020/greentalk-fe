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
  MGRealTimePeriod,
  MGRealTimeSyncMode,
  MGRealTimeZoom,
  type MGRealTimeChartOutput,
  type MGRealTimeChartType,
  type MGRealTimeZoomOption,
} from "@/types";

type Props = {
  chartOutput: MGRealTimeChartOutput | null;
  isLoading?: boolean;
  shouldShowAiChart: boolean;
  shouldShowPiChart: boolean;
};

type ZoomApplyTrigger = "zoom-button" | "period-change" | "initial-load" | "language-change";

type PendingZoomApplyItem = {
  zoomKey: string;
  trigger: ZoomApplyTrigger;
};

type PendingZoomApplyState = Partial<Record<MGRealTimeChartType, PendingZoomApplyItem>>;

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
export const OManagementRealtimeChartContainer = ({
  chartOutput,
  isLoading,
  shouldShowAiChart,
  shouldShowPiChart,
}: Props) => {
  const { t, i18n } = useTranslation("management-graph");
  const aiChartRef = React.useRef<HighchartsReactRefObject | null>(null);
  const piChartRef = React.useRef<HighchartsReactRefObject | null>(null);
  const syncRef = React.useRef(true);
  const syncToggleRef = React.useRef(false);
  const pendingZoomApplyRef = React.useRef<PendingZoomApplyState>({});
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
  const [aiZoomKey, setAiZoomKey] = React.useState<string>(zoomKey);
  const [piZoomKey, setPiZoomKey] = React.useState<string>(zoomKey);
  const aiZoomKeyRef = React.useRef(aiZoomKey);
  const piZoomKeyRef = React.useRef(piZoomKey);

  React.useEffect(() => {
    aiZoomKeyRef.current = aiZoomKey;
  }, [aiZoomKey]);

  React.useEffect(() => {
    piZoomKeyRef.current = piZoomKey;
  }, [piZoomKey]);

  React.useEffect(() => {
    syncRef.current = syncMode === MGRealTimeSyncMode.SYNC;
    if (syncMode === MGRealTimeSyncMode.SYNC) {
      setAiZoomKey(zoomKey);
      setPiZoomKey(zoomKey);
    }
  }, [syncMode, zoomKey]);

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

  const getZoomKeyByTarget = React.useCallback(
    (target: MGRealTimeChartType): string =>
      target === MGRealTimeChart.AI ? aiZoomKeyRef.current : piZoomKeyRef.current,
    [],
  );

  const applyZoomKey = React.useCallback(
    (target: MGRealTimeChartType, nextZoomKey: string) => {
      if (syncRef.current) {
        if (aiZoomKeyRef.current !== nextZoomKey) setAiZoomKey(nextZoomKey);
        if (piZoomKeyRef.current !== nextZoomKey) setPiZoomKey(nextZoomKey);
      } else if (target === MGRealTimeChart.AI) {
        if (aiZoomKeyRef.current !== nextZoomKey) setAiZoomKey(nextZoomKey);
      } else if (piZoomKeyRef.current !== nextZoomKey) {
        setPiZoomKey(nextZoomKey);
      }

      setZoomKey(nextZoomKey);
    },
    [setZoomKey],
  );

  /**
   * Apply zoom preset to target chart and mirror to peer chart when sync mode is active.
   */
  const applyZoomByKey = React.useCallback(
    (
      target: MGRealTimeChartType,
      nextZoomKey: string,
      trigger: ZoomApplyTrigger = "zoom-button",
    ): boolean => {
      if (zoomOptions.length === 0) return false;

      const option = zoomOptions.find((zoom) => zoom.key === nextZoomKey) ?? zoomOptions[0];
      const aiChart = aiChartRef.current?.chart;
      const piChart = piChartRef.current?.chart;
      const targetChart = target === MGRealTimeChart.AI ? aiChart : piChart;
      const otherChart = target === MGRealTimeChart.AI ? piChart : aiChart;
      if (!targetChart) return false;

      const xAxis = targetChart.xAxis[0] as Highcharts.Axis & {
        dataMin?: number;
        dataMax?: number;
      };

      const axisExtremes = xAxis.getExtremes();
      const fullRangeMin = Number(
        chartOutput?.xRange.min ?? axisExtremes.dataMin ?? xAxis.dataMin ?? axisExtremes.min,
      );
      const fullRangeMax = Number(
        chartOutput?.xRange.max ?? axisExtremes.dataMax ?? xAxis.dataMax ?? axisExtremes.max,
      );
      if (
        !Number.isFinite(fullRangeMin) ||
        !Number.isFinite(fullRangeMax) ||
        fullRangeMin >= fullRangeMax
      ) {
        return false;
      }

      const currentAxisMax = Number(axisExtremes.max ?? xAxis.max);
      const anchorMax =
        trigger === "zoom-button" && Number.isFinite(currentAxisMax)
          ? currentAxisMax
          : fullRangeMax;

      if (!Number.isFinite(anchorMax) || anchorMax <= fullRangeMin) return false;

      const isLargestPreset = zoomOptions[zoomOptions.length - 1]?.key === option.key;
      const shouldUseFullRange =
        trigger === "zoom-button" && period === MGRealTimePeriod.TIME && isLargestPreset;

      const maxValue = shouldUseFullRange ? fullRangeMax : Math.min(fullRangeMax, anchorMax);
      let minValue = shouldUseFullRange ? fullRangeMin : getZoomRangeMin(maxValue, option);
      minValue = Number.isFinite(minValue) ? Math.max(fullRangeMin, minValue) : Number.NaN;
      if (minValue >= maxValue) minValue = fullRangeMin;

      if (!Number.isFinite(minValue) || !Number.isFinite(maxValue) || minValue >= maxValue) {
        return false;
      }

      applyZoomKey(target, option.key);

      if (syncRef.current && otherChart) {
        syncToggleRef.current = true;
      }

      targetChart.xAxis[0].setExtremes(minValue, maxValue, true, false, {
        trigger,
        zoomKey: option.key,
      } as unknown as Highcharts.AxisSetExtremesEventObject);

      if (syncRef.current && otherChart) {
        otherChart.xAxis[0].setExtremes(minValue, maxValue, true, false, {
          trigger: `${trigger}-sync`,
          zoomKey: option.key,
        } as unknown as Highcharts.AxisSetExtremesEventObject);

        if (typeof window === "undefined") {
          syncToggleRef.current = false;
        } else {
          window.requestAnimationFrame(() => {
            syncToggleRef.current = false;
          });
        }
      }

      return true;
    },
    [applyZoomKey, chartOutput?.xRange.max, chartOutput?.xRange.min, period, zoomOptions],
  );

  /**
   * Run delayed zoom request when a chart instance becomes available.
   */
  const flushPendingZoomApply = React.useCallback(
    (target: MGRealTimeChartType, phase: "load" | "redraw") => {
      if (phase !== "load") return;

      const pending = pendingZoomApplyRef.current[target];
      if (!pending) return;

      const applied = applyZoomByKey(target, pending.zoomKey, pending.trigger);
      if (applied) {
        delete pendingZoomApplyRef.current[target];
      }
    },
    [applyZoomByKey],
  );

  const requestZoomApply = React.useCallback(
    (target: MGRealTimeChartType, nextZoomKey: string, trigger: ZoomApplyTrigger) => {
      pendingZoomApplyRef.current[target] = { zoomKey: nextZoomKey, trigger };
      const applied = applyZoomByKey(target, nextZoomKey, trigger);
      if (applied) {
        delete pendingZoomApplyRef.current[target];
      }
    },
    [applyZoomByKey],
  );

  const handleAiChartLifecycle = React.useCallback(
    (phase: "load" | "redraw") => {
      flushPendingZoomApply(MGRealTimeChart.AI, phase);
    },
    [flushPendingZoomApply],
  );

  const handlePiChartLifecycle = React.useCallback(
    (phase: "load" | "redraw") => {
      flushPendingZoomApply(MGRealTimeChart.PI, phase);
    },
    [flushPendingZoomApply],
  );

  React.useEffect(() => {
    if (zoomOptions.length === 0) return;
    const fallbackZoomKey = zoomOptions[0]?.key ?? "0";
    const isValidZoomKey = (key: string) => zoomOptions.some((option) => option.key === key);
    const normalizedZoomKey = isValidZoomKey(zoomKey) ? zoomKey : fallbackZoomKey;

    if (!isValidZoomKey(zoomKey)) {
      setZoomKey(fallbackZoomKey);
    }

    if (syncRef.current) {
      if (aiZoomKeyRef.current !== normalizedZoomKey) setAiZoomKey(normalizedZoomKey);
      if (piZoomKeyRef.current !== normalizedZoomKey) setPiZoomKey(normalizedZoomKey);
      return;
    }

    if (!isValidZoomKey(aiZoomKeyRef.current)) setAiZoomKey(fallbackZoomKey);
    if (!isValidZoomKey(piZoomKeyRef.current)) setPiZoomKey(fallbackZoomKey);
  }, [setZoomKey, zoomKey, zoomOptions]);

  React.useEffect(() => {
    const previousPeriod = previousPeriodRef.current;
    previousPeriodRef.current = period;
    if (previousPeriod === null) return;
    if (previousPeriod === period) return;
    if (!chartOutput) return;

    if (hasAi) {
      requestZoomApply(MGRealTimeChart.AI, getZoomKeyByTarget(MGRealTimeChart.AI), "period-change");
    }
    if (hasPi) {
      requestZoomApply(MGRealTimeChart.PI, getZoomKeyByTarget(MGRealTimeChart.PI), "period-change");
    }
  }, [chartOutput, getZoomKeyByTarget, hasAi, hasPi, period, requestZoomApply]);

  React.useEffect(() => {
    const hasChartOutput = Boolean(chartOutput);
    if (hasChartOutput && !hadChartOutputRef.current) {
      if (hasAi) {
        requestZoomApply(
          MGRealTimeChart.AI,
          getZoomKeyByTarget(MGRealTimeChart.AI),
          "initial-load",
        );
      }
      if (hasPi) {
        requestZoomApply(
          MGRealTimeChart.PI,
          getZoomKeyByTarget(MGRealTimeChart.PI),
          "initial-load",
        );
      }
    }
    hadChartOutputRef.current = hasChartOutput;
  }, [chartOutput, getZoomKeyByTarget, hasAi, hasPi, requestZoomApply]);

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
      if (hasAi) {
        requestZoomApply(
          MGRealTimeChart.AI,
          getZoomKeyByTarget(MGRealTimeChart.AI),
          "language-change",
        );
      }
      if (hasPi) {
        requestZoomApply(
          MGRealTimeChart.PI,
          getZoomKeyByTarget(MGRealTimeChart.PI),
          "language-change",
        );
      }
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
    getZoomKeyByTarget,
    hasAi,
    hasPi,
    i18n.language,
    i18n.resolvedLanguage,
    reflowRealtimeCharts,
    requestZoomApply,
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
      if (syncToggleRef.current) return;
      if (!syncRef.current) return;

      const otherChart =
        target === MGRealTimeChart.AI ? piChartRef.current?.chart : aiChartRef.current?.chart;
      if (!otherChart || event.min === undefined || event.max === undefined) return;

      syncToggleRef.current = true;
      otherChart.xAxis[0].setExtremes(event.min, event.max, true, false, {
        trigger: "sync-peer",
      } as unknown as Highcharts.AxisSetExtremesEventObject);

      if (typeof window === "undefined") {
        syncToggleRef.current = false;
      } else {
        window.requestAnimationFrame(() => {
          syncToggleRef.current = false;
        });
      }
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
    (target: MGRealTimeChartType) => (nextZoomKey: string) => {
      applyZoomByKey(target, nextZoomKey);
    },
    [applyZoomByKey],
  );

  const handleAiZoomChange = React.useMemo(
    () => handleZoomChange(MGRealTimeChart.AI),
    [handleZoomChange],
  );
  const handlePiZoomChange = React.useMemo(
    () => handleZoomChange(MGRealTimeChart.PI),
    [handleZoomChange],
  );

  return (
    <div className="flex flex-col gap-4">
      {shouldShowAiChart && (
        <OManagementRealtimeAiChart
          chartRef={aiChartRef}
          data={chartOutput?.ai ?? { series: [], yAxis: [], units: [] }}
          xRange={chartOutput?.xRange ?? null}
          period={period}
          tickMode={tickMode}
          hasPi={shouldShowPiChart}
          isLoading={isLoading}
          onSetExtremes={handleAiSetExtremes}
          zoomLabel={zoomSelectorLabel}
          zoomOptions={zoomOptions}
          zoomKey={aiZoomKey}
          onZoomChange={handleAiZoomChange}
          onChartLifecycle={handleAiChartLifecycle}
        />
      )}

      {shouldShowPiChart && (
        <OManagementRealtimePiChart
          chartRef={piChartRef}
          data={chartOutput?.pi ?? { series: [], yAxis: [], units: [] }}
          xRange={chartOutput?.xRange ?? null}
          period={period}
          hasAi={shouldShowAiChart}
          isLoading={isLoading}
          onSetExtremes={handlePiSetExtremes}
          zoomLabel={zoomSelectorLabel}
          zoomOptions={zoomOptions}
          zoomKey={piZoomKey}
          onZoomChange={handlePiZoomChange}
          onChartLifecycle={handlePiChartLifecycle}
        />
      )}
    </div>
  );
};
