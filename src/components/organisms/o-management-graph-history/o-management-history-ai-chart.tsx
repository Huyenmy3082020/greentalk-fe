"use client";

import Highcharts from "highcharts/highstock";
import React from "react";
import { useTranslation } from "react-i18next";

import {
  AI_CHART_HEIGHT,
  AI_CHART_HEIGHT_SPLIT,
  AI_Y_AXIS_OFFSET,
} from "./o-management-graph-history.constant";
import {
  adjustHistoryYAxisOffset,
  buildHistoryAiTooltipFormatter,
  getXAxisLabelFormats,
} from "./o-management-graph-history.helper";

import type { MGHistoryChartOutput, MGHistoryPeriodType } from "@/types";
import type HighchartsReact from "highcharts-react-official";

import { AChartWrapper } from "@/components/atoms/a-chart";
import { ALoading } from "@/components/atoms/a-loading";

type ManagementGraphHistoryAiChartProps = {
  chartRef: React.RefObject<HighchartsReact.RefObject | null>;
  data: MGHistoryChartOutput["ai"];
  period: MGHistoryPeriodType;
  onSetExtremes: Highcharts.XAxisEventsOptions["setExtremes"];
  hasPi?: boolean;
  isLoading?: boolean;
};

export const OManagementHistoryAiChart = React.memo(function OManagementHistoryAiChart({
  chartRef,
  data,
  period,
  onSetExtremes,
  hasPi = false,
  isLoading,
}: ManagementGraphHistoryAiChartProps) {
  const { i18n } = useTranslation();
  const containerRef = React.useRef<HTMLDivElement>(null);
  const totalAiSeriesRef = React.useRef(data.units.length * 2);
  const unitsRef = React.useRef(data.units);
  const chartHeight = hasPi ? AI_CHART_HEIGHT_SPLIT : AI_CHART_HEIGHT;
  const shouldShowLoading = Boolean(isLoading) && data.series.length === 0;

  const tooltipFormatter = React.useMemo(
    () => buildHistoryAiTooltipFormatter({ unitsRef, period, locale: i18n.language }),
    [period, i18n.language],
  );

  const updateYAxisByVisibility = React.useCallback((chart: Highcharts.Chart) => {
    const totalUnits = Number(totalAiSeriesRef.current);
    const units = unitsRef.current;
    if (totalUnits === 0) return;

    const yAxisView = units.map((_, i) => {
      const candlestickIndex = i * 2;
      const lineIndex = candlestickIndex + 1;
      return !!(chart.series[candlestickIndex]?.visible || chart.series[lineIndex]?.visible);
    });

    const offsets = adjustHistoryYAxisOffset(units, yAxisView, false, AI_Y_AXIS_OFFSET);

    offsets.forEach((offset, i) => {
      const unitName = offset === 0 ? "" : `(${units[i]})`;
      chart.yAxis[i]?.update({ offset, title: { text: unitName } }, false);
    });

    chart.redraw();
  }, []);

  React.useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof ResizeObserver === "undefined") return;

    let rafId: number;
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        chartRef.current?.chart?.reflow();
      });
    });

    observer.observe(container);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(rafId);
    };
  }, [chartRef]);

  React.useEffect(() => {
    totalAiSeriesRef.current = data.units.length * 2;
    unitsRef.current = data.units;
  }, [data.units]);

  const aiOptions: Highcharts.Options = React.useMemo(
    () => ({
      title: { text: "" },
      chart: {
        animation: false,
        spacingTop: 12,
        height: chartHeight,
        backgroundColor: "transparent",
        zooming: { mouseWheel: { enabled: false } },
      },
      navigator: { enabled: true },
      scrollbar: { enabled: true },
      legend: { enabled: true },
      tooltip: { enabled: true, useHTML: true, formatter: tooltipFormatter },
      xAxis: {
        type: "datetime",
        dateTimeLabelFormats: getXAxisLabelFormats(period),
        events: { setExtremes: onSetExtremes },
        min: data.xRange?.min,
        max: data.xRange?.max,
        showEmpty: true,
        showFirstLabel: true,
        showLastLabel: true,
        // Cài đặt quan trọng để logic Zoom All chính xác:
        ordinal: false, // Trục thời gian tuyến tính
        startOnTick: false, // Không bo tròn điểm đầu
        endOnTick: false, // Không bo tròn điểm cuối
        minRange: 1000 * 60, // Zoom tối thiểu 1 phút
      },
      yAxis: data.yAxis,
      plotOptions: {
        series: {
          dataGrouping: { enabled: false },
          animation: false,
          events: {
            show: function () {
              const totalSeries = Number(totalAiSeriesRef.current);
              if (this.index >= totalSeries) return;
              updateYAxisByVisibility(this.chart);
            },
            hide: function () {
              const totalSeries = Number(totalAiSeriesRef.current);
              if (this.index >= totalSeries) return;
              updateYAxisByVisibility(this.chart);
            },
          },
        },
        line: {
          lineWidth: 2,
          marker: { symbol: "circle", radius: 3, enabled: true, fillColor: "var(--color-white)" },
        },
      },
      series: data.series,
      rangeSelector: { enabled: false }, // Dùng custom selector bên ngoài
    }),
    [chartHeight, data, period, updateYAxisByVisibility, onSetExtremes, tooltipFormatter],
  );

  return (
    <div className="h-full" ref={containerRef}>
      {shouldShowLoading ? (
        <div className="flex items-center justify-center" style={{ height: chartHeight }}>
          <ALoading className="size-8" />
        </div>
      ) : (
        <AChartWrapper
          highcharts={Highcharts}
          options={aiOptions}
          chartRef={chartRef}
          constructorType="stockChart"
          immutable
          containerProps={{ style: { height: chartHeight, minHeight: chartHeight } }}
        />
      )}
    </div>
  );
});
