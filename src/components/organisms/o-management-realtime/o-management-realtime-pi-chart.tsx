import { Legend, Tooltip, XAxis, YAxis } from "@highcharts/react/options";
import { StockChart, StockSeries, type HighchartsReactRefObject } from "@highcharts/react/Stock";
import React from "react";

import {
  chartDateTimeLabelFormats,
  createRealtimeStockBaseOptions,
  getMinTickInterval,
  resolveChartMargins,
  shouldEnableLiveRedraw,
} from "./o-management-realtime-chart-options.helper";
import { mapSeriesToStockSeries } from "./o-management-realtime-chart-series.helper";
import { adjustYOffset, buildPiTooltipFormatter } from "./o-management-realtime-chart.helper";
import {
  PI_CHART_HEIGHT,
  PI_CHART_HEIGHT_SPLIT,
  Y_AXIS_OFFSET_PI,
} from "./o-management-realtime.constant";

import type Highcharts from "highcharts/highstock";

import { ALoading } from "@/components/atoms/a-loading";
import { MTimePeriodSelector } from "@/components/molecules/m-time-period-selector";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
  type MGRealTimeChartOutput,
  type MGRealTimePeriodType,
  type MGRealTimeZoomOption,
} from "@/types";

interface Props {
  chartRef: React.RefObject<HighchartsReactRefObject | null>;
  data: MGRealTimeChartOutput["pi"];
  xRange: MGRealTimeChartOutput["xRange"] | null;
  period: MGRealTimePeriodType;
  hasAi: boolean;
  isLoading?: boolean;
  onSetExtremes: Highcharts.XAxisEventsOptions["setExtremes"];
  zoomLabel: string;
  zoomOptions: MGRealTimeZoomOption[];
  zoomKey: string;
  onZoomChange: (zoomKey: string) => void;
  onChartLifecycle?: (phase: "load" | "redraw") => void;
}

const Y_AXIS_MIN_MARGIN = 44;
const Y_AXIS_LABEL_GUTTER = 56;

const getAxisStyleColor = (styleValue: unknown): string | undefined => {
  const style = styleValue as { color?: unknown } | undefined;
  return typeof style?.color === "string" ? style.color : undefined;
};

const getAxisOpposite = (axis: Highcharts.Axis | undefined): boolean | undefined => {
  const axisOptions = axis?.options as Highcharts.YAxisOptions | undefined;
  return typeof axisOptions?.opposite === "boolean" ? axisOptions.opposite : undefined;
};

/**
 * Render PI stock chart with dynamic Y-axis offsets and zoom controls.
 */
export const OManagementRealtimePiChart = React.memo(
  function OManagementRealtimePiChart({
    chartRef,
    data,
    xRange,
    period,
    hasAi,
    isLoading,
    onSetExtremes,
    zoomLabel,
    zoomOptions,
    zoomKey,
    onZoomChange,
    onChartLifecycle,
  }: Props) {
    const containerRef = React.useRef<HTMLDivElement>(null);
    const shouldShowLoading = Boolean(isLoading) && data.series.length === 0;
    const chartHeight = hasAi ? PI_CHART_HEIGHT_SPLIT : PI_CHART_HEIGHT;
    const yAxisRefreshRafRef = React.useRef<number | null>(null);

    const chartSeries = React.useMemo(() => mapSeriesToStockSeries(data.series), [data.series]);
    const tooltipFormatter = React.useMemo(() => buildPiTooltipFormatter(data.units), [data.units]);
    const zoomPeriods = React.useMemo(
      () => zoomOptions.map((zoomOption) => ({ key: zoomOption.key, label: zoomOption.label })),
      [zoomOptions],
    );
    const initialChartMargins = React.useMemo(
      () => resolveChartMargins(data.yAxis as Highcharts.YAxisOptions[]),
      [data.yAxis],
    );
    const liveRedraw = React.useMemo(
      () => shouldEnableLiveRedraw(data.series as Highcharts.SeriesOptionsType[]),
      [data.series],
    );

    /**
     * Apply selected zoom preset from the local selector.
     */
    const handleZoomChange = React.useCallback(
      (nextZoomKey: string) => {
        if (isLoading) return;
        onZoomChange(nextZoomKey);
      },
      [isLoading, onZoomChange],
    );

    /**
     * Recompute Y-axis visibility, offsets and safe chart margins after legend toggles.
     */
    const updateYAxisByVisibility = React.useCallback(
      (chart: Highcharts.Chart) => {
        if (data.units.length === 0) return;

        const yAxisView = data.units.map((_, index) => {
          const columnSeries = chart.get(`pi${index}`) as Highcharts.Series | undefined;
          return Boolean(columnSeries?.visible);
        });

        const offsets = adjustYOffset(data.units, yAxisView, true, Y_AXIS_OFFSET_PI);
        let leftOffsetMax = 0;
        let rightOffsetMax = 0;

        for (let index = 0; index < offsets.length; index += 1) {
          const unitLabel = offsets[index] === 0 ? "" : `(${data.units[index] ?? ""})`;
          const configuredAxis = data.yAxis[index] as Highcharts.YAxisOptions | undefined;
          const configuredLabelColor = getAxisStyleColor(configuredAxis?.labels?.style);
          const configuredTitleColor = getAxisStyleColor(configuredAxis?.title?.style);
          const columnSeries = chart.get(`pi${index}`) as Highcharts.Series | undefined;

          const offsetValue = Math.max(0, Number(offsets[index] ?? 0));
          const isOpposite = Boolean(
            getAxisOpposite(chart.yAxis[index]) ?? configuredAxis?.opposite,
          );
          if (isOpposite) rightOffsetMax = Math.max(rightOffsetMax, offsetValue);
          else leftOffsetMax = Math.max(leftOffsetMax, offsetValue);

          const resolvedColor =
            (typeof configuredLabelColor === "string" && configuredLabelColor) ||
            (typeof configuredTitleColor === "string" && configuredTitleColor) ||
            (typeof columnSeries?.color === "string" ? columnSeries.color : "#334155");

          chart.yAxis[index]?.update(
            {
              offset: offsets[index],
              title: {
                text: unitLabel,
                style: {
                  color: resolvedColor,
                },
              },
              labels: {
                style: {
                  color: resolvedColor,
                },
              },
            },
            false,
          );
        }

        const nextMarginLeft = Math.max(Y_AXIS_MIN_MARGIN, Y_AXIS_LABEL_GUTTER + leftOffsetMax);
        const nextMarginRight = Math.max(Y_AXIS_MIN_MARGIN, Y_AXIS_LABEL_GUTTER + rightOffsetMax);
        const currentMarginLeft = Number(chart.options.chart?.marginLeft ?? 0);
        const currentMarginRight = Number(chart.options.chart?.marginRight ?? 0);
        let shouldResetSize = false;

        if (
          Math.abs(currentMarginLeft - nextMarginLeft) >= 1 ||
          Math.abs(currentMarginRight - nextMarginRight) >= 1
        ) {
          chart.update(
            {
              chart: {
                marginLeft: nextMarginLeft,
                marginRight: nextMarginRight,
              },
            },
            false,
          );
          shouldResetSize = true;
        }

        if (shouldResetSize) chart.reflow();
        chart.redraw();
      },
      [data.units, data.yAxis],
    );

    /**
     * Batch Y-axis refresh to the next animation frame.
     */
    const scheduleYAxisRefresh = React.useCallback(
      (chart: Highcharts.Chart) => {
        if (typeof window === "undefined") {
          updateYAxisByVisibility(chart);
          return;
        }

        if (yAxisRefreshRafRef.current !== null) {
          window.cancelAnimationFrame(yAxisRefreshRafRef.current);
        }

        yAxisRefreshRafRef.current = window.requestAnimationFrame(() => {
          yAxisRefreshRafRef.current = null;
          updateYAxisByVisibility(chart);
        });
      },
      [updateYAxisByVisibility],
    );

    React.useEffect(() => {
      const container = containerRef.current;
      if (!container || typeof ResizeObserver === "undefined") return;

      const observer = new ResizeObserver(() => {
        chartRef.current?.chart?.reflow();
      });

      observer.observe(container);
      return () => observer.disconnect();
    }, [chartRef]);

    React.useEffect(() => {
      return () => {
        if (typeof window === "undefined") return;
        if (yAxisRefreshRafRef.current !== null) {
          window.cancelAnimationFrame(yAxisRefreshRafRef.current);
        }
      };
    }, []);

    const baseOptions = React.useMemo<Highcharts.Options>(
      () =>
        createRealtimeStockBaseOptions({
          chartHeight,
          marginLeft: initialChartMargins.marginLeft,
          marginRight: initialChartMargins.marginRight,
          onChartLifecycle,
          liveRedraw,
        }),
      [
        chartHeight,
        initialChartMargins.marginLeft,
        initialChartMargins.marginRight,
        liveRedraw,
        onChartLifecycle,
      ],
    );

    return (
      <Card className="border border-gray-200 rounded-2xl bg-white p-0">
        <CardContent className="p-4 flex flex-col gap-0">
          <div className={cn("w-fit", isLoading && "pointer-events-none opacity-70")}>
            <MTimePeriodSelector<string>
              label={zoomLabel}
              period={zoomKey}
              periods={zoomPeriods}
              onPeriodChange={handleZoomChange}
              disabled={isLoading}
            />
          </div>
          <div ref={containerRef}>
            {shouldShowLoading ? (
              <div
                className="relative overflow-hidden border-slate-200 mt-4"
                style={{ height: chartHeight, minHeight: chartHeight }}
              >
                <div className="absolute inset-0 bg-card" />
                <div className="relative z-10 flex h-full w-full items-center justify-center">
                  <ALoading className="size-7 text-slate-500" />
                </div>
              </div>
            ) : (
              <StockChart
                ref={chartRef}
                options={baseOptions}
                containerProps={{
                  className: cn("w-full"),
                  style: { height: chartHeight, minHeight: chartHeight },
                }}
              >
                <Legend
                  enabled
                  layout="horizontal"
                  align="right"
                  verticalAlign="top"
                  events={{
                    itemClick(event): void {
                      const legendItem = event.legendItem as
                        | Highcharts.Series
                        | Highcharts.Point
                        | undefined;
                      if (!legendItem || !("chart" in legendItem)) return;
                      if (String(legendItem.options?.id ?? "").startsWith("lostPi")) return;
                      scheduleYAxisRefresh(legendItem.chart);
                    },
                  }}
                  itemDistance={12}
                  symbolRadius={0}
                />
                <Tooltip
                  enabled
                  shared
                  useHTML
                  animation={{ duration: 0 }}
                  formatter={tooltipFormatter}
                  backgroundColor="transparent"
                  borderWidth={0}
                  shadow={false}
                />
                <XAxis
                  type="datetime"
                  min={xRange?.min}
                  max={xRange?.max}
                  minTickInterval={getMinTickInterval(period)}
                  dateTimeLabelFormats={chartDateTimeLabelFormats}
                  ordinal={false}
                  startOnTick={false}
                  endOnTick={false}
                  events={{
                    setExtremes: onSetExtremes,
                  }}
                />
                {data.yAxis.map((axis, index) => (
                  <YAxis
                    key={`pi-y-axis-${index}`}
                    {...(axis as unknown as Record<string, unknown>)}
                  />
                ))}
                {chartSeries.map((series) => (
                  <StockSeries
                    key={series.key}
                    type={series.type}
                    data={series.data}
                    options={series.options}
                  />
                ))}
              </StockChart>
            )}
          </div>
        </CardContent>
      </Card>
    );
  },
  (prev, next) =>
    prev.data === next.data &&
    prev.xRange?.min === next.xRange?.min &&
    prev.xRange?.max === next.xRange?.max &&
    prev.period === next.period &&
    prev.hasAi === next.hasAi &&
    prev.isLoading === next.isLoading &&
    prev.onSetExtremes === next.onSetExtremes &&
    prev.zoomLabel === next.zoomLabel &&
    prev.zoomOptions === next.zoomOptions &&
    prev.zoomKey === next.zoomKey &&
    prev.onZoomChange === next.onZoomChange &&
    prev.onChartLifecycle === next.onChartLifecycle &&
    prev.chartRef === next.chartRef,
);
