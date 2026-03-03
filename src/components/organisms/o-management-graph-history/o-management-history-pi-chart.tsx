import Highcharts from "highcharts/highstock";
import React from "react";

import {
  PI_CHART_HEIGHT,
  PI_CHART_HEIGHT_SPLIT,
  PI_Y_AXIS_OFFSET,
} from "./o-management-graph-history.constant";
import {
  adjustHistoryYAxisOffset,
  buildHistoryPiTooltipFormatter,
  getXAxisLabelFormats,
} from "./o-management-graph-history.helper";

import type { MGHistoryChartOutput, MGHistoryPeriodType } from "@/types";
import type HighchartsReact from "highcharts-react-official";

import { AChartWrapper } from "@/components/atoms/a-chart";
import { ALoading } from "@/components/atoms/a-loading";

type ManagementGraphHistoryPiChartProps = {
  chartRef: React.RefObject<HighchartsReact.RefObject | null>;
  data: MGHistoryChartOutput["pi"];
  range: MGHistoryChartOutput["range"];
  period: MGHistoryPeriodType;
  onSetExtremes: Highcharts.XAxisEventsOptions["setExtremes"];
  hasAi?: boolean;
  isLoading?: boolean;
};

export const OManagementHistoryPiChart = React.memo(function OManagementHistoryPiChart({
  chartRef,
  data,
  period,
  onSetExtremes,
  hasAi = false,
  isLoading,
  range,
}: ManagementGraphHistoryPiChartProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const shouldShowLoading = Boolean(isLoading) && data.series.length === 0;
  const chartHeight = hasAi ? PI_CHART_HEIGHT_SPLIT : PI_CHART_HEIGHT;

  const tooltipFormatter = React.useMemo(
    () => buildHistoryPiTooltipFormatter({ units: data.units, period }),
    [data.units, period],
  );

  const updateYAxisByVisibility = React.useCallback(
    (chart: Highcharts.Chart) => {
      const totalUnits = data.units.length;
      if (totalUnits === 0) return;

      const yAxisView = data.units.map((_, i) => Boolean(chart.series[i]?.visible));

      const offsets = adjustHistoryYAxisOffset(data.units, yAxisView, true, PI_Y_AXIS_OFFSET);

      offsets.forEach((offset, i) => {
        const unitName = offset === 0 ? "" : `(${data.units[i]})`;
        chart.yAxis[i]?.update({ offset, title: { text: unitName } }, false);
      });

      // Reflow instead of hard setSize so chart remains responsive to container resize.
      chart.reflow();
      chart.redraw();
    },
    [data.units],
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

  const piOptions: Highcharts.Options = React.useMemo(
    () => ({
      title: { text: "" },
      chart: {
        animation: false,
        spacingTop: 12,
        height: chartHeight,
        backgroundColor: "transparent",
        zooming: {
          mouseWheel: {
            enabled: false,
          },
        },
      },
      credits: { enabled: false },
      navigator: {
        enabled: true,
      },
      scrollbar: {
        enabled: true,
      },
      legend: {
        enabled: true,
      },
      tooltip: {
        enabled: true,
        useHTML: true,
        formatter: tooltipFormatter,
      },
      xAxis: {
        type: "datetime",
        dateTimeLabelFormats: getXAxisLabelFormats(period),
        events: {
          setExtremes: onSetExtremes,
        },
        min: range?.min,
        max: range?.max,
        showEmpty: true,
        showFirstLabel: true,
        showLastLabel: true,
        ordinal: false,
        startOnTick: false,
        endOnTick: false,
        minRange: 1000 * 60,
      },
      yAxis: data.yAxis,
      plotOptions: {
        column: {
          borderRadius: 0,
          borderWidth: 0,
          pointPadding: 0.08,
        },
        series: {
          events: {
            show: function show(this: Highcharts.Series) {
              const totalSeries = data.units.length;
              if (this.index >= totalSeries) return;
              updateYAxisByVisibility(this.chart);
            },
            hide: function hide(this: Highcharts.Series) {
              const totalSeries = data.units.length;
              if (this.index >= totalSeries) return;
              updateYAxisByVisibility(this.chart);
            },
          },
          dataGrouping: {
            enabled: false,
          },
          animation: false,
        },
      },
      series: data.series,
      rangeSelector: { enabled: false },
    }),
    [chartHeight, data, period, range, updateYAxisByVisibility, onSetExtremes, tooltipFormatter],
  );

  return (
    <div className="h-full" ref={containerRef}>
      {shouldShowLoading ? (
        <div
          className="flex items-center justify-center"
          style={{ height: chartHeight, minHeight: chartHeight }}
        >
          <ALoading className="size-8" />
        </div>
      ) : (
        <AChartWrapper
          highcharts={Highcharts}
          options={piOptions}
          chartRef={chartRef}
          constructorType="stockChart"
          immutable
          containerProps={{
            style: { height: chartHeight, minHeight: chartHeight },
          }}
        />
      )}
    </div>
  );
});
