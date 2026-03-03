import Highcharts from "highcharts/highstock";
import React from "react";

import {
  AI_CHART_HEIGHT,
  AI_CHART_HEIGHT_SPLIT,
  AI_Y_AXIS_OFFSET,
} from "./o-management-graph-history.constant";
import {
  adjustHistoryYAxisOffset,
  buildHistoryAiTooltipFormatter,
  getXAxisLabelFormats,
  getZoomButtons,
} from "./o-management-graph-history.helper";

import type { MGHistoryChartOutput, MGHistoryPeriodType } from "@/types";
import type HighchartsReact from "highcharts-react-official";

import {
  AChartWrapper,
  getStockNavigatorOptions,
  getStockScrollbarOptions,
} from "@/components/atoms/a-chart";
import { ALoading } from "@/components/atoms/a-loading";

type ManagementGraphHistoryAiChartProps = {
  chartRef: React.RefObject<HighchartsReact.RefObject | null>;
  data: MGHistoryChartOutput["ai"];
  period: MGHistoryPeriodType;
  onSetExtremes: Highcharts.XAxisEventsOptions["setExtremes"];
  hasPi?: boolean;
  isLoading?: boolean;
};

export const OManagementHistoryAiChart = ({
  chartRef,
  data,
  period,
  onSetExtremes,
  hasPi = false,
  isLoading,
}: ManagementGraphHistoryAiChartProps) => {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const shouldShowLoading = Boolean(isLoading) && data.series.length === 0;
  const chartHeight = hasPi ? AI_CHART_HEIGHT_SPLIT : AI_CHART_HEIGHT;

  const tooltipFormatter = React.useMemo(
    () =>
      buildHistoryAiTooltipFormatter({
        units: data.units,
        period,
      }),
    [data.units, period],
  );

  const updateYAxisByVisibility = React.useCallback(
    (chart: Highcharts.Chart) => {
      const totalUnits = data.units.length;
      if (totalUnits === 0) return;

      const yAxisView: boolean[] = [];
      for (let i = 0; i < totalUnits; i++) {
        const candlestickIndex = i * 2;
        const lineIndex = candlestickIndex + 1;

        const isVisible =
          Boolean(chart.series[candlestickIndex]?.visible) ||
          Boolean(chart.series[lineIndex]?.visible);

        yAxisView.push(isVisible);
      }

      const offsets = adjustHistoryYAxisOffset(data.units, yAxisView, false, AI_Y_AXIS_OFFSET);

      for (let i = 0; i < offsets.length; i++) {
        const unitName = offsets[i] === 0 ? "" : `(${data.units[i]})`;

        chart.yAxis[i]?.update(
          {
            offset: offsets[i],
            title: {
              text: unitName,
            },
          },
          false,
        );
      }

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

  const aiOptions: Highcharts.Options = React.useMemo(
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
      navigator: getStockNavigatorOptions({}),
      scrollbar: getStockScrollbarOptions({}),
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
        showEmpty: true,
        dateTimeLabelFormats: getXAxisLabelFormats(period),
        events: {
          setExtremes: onSetExtremes,
        },
        showFirstLabel: true,
        showLastLabel: true,
      },
      yAxis: data.yAxis,
      plotOptions: {
        candlestick: {},
        line: {
          lineWidth: 2,
          marker: {
            symbol: "circle",
            radius: 3,
            enabled: true,
            fillColor: "var(--color-white)",
          },
        },
        series: {
          events: {
            show: function show(this: Highcharts.Series) {
              const totalSeries = data.units.length * 2;
              if (this.index >= totalSeries) return;
              updateYAxisByVisibility(this.chart);
            },
            hide: function hide(this: Highcharts.Series) {
              const totalSeries = data.units.length * 2;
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
      rangeSelector: {
        enabled: false,
        selected: 3,
        buttonTheme: {
          fill: "#fff",
          stroke: "#e2e8f0",
          "stroke-width": 1,
          r: 6,
          style: { color: "var(--color-foreground)", fontSize: "12px" },
          states: {
            hover: {
              fill: "var(--color-primary)",
              stroke: "#cbd5e1",
              style: { color: "var(--color-white)" },
            },
            select: {
              fill: "var(--color-primary)",
              stroke: "#ccc",
              style: { color: "var(--color-white)" },
            },
          },
          width: 57,
          height: 28,
        },
        inputEnabled: false,
        labelStyle: { color: "var(--color-foreground)", fontSize: "12px" },
        buttons: getZoomButtons(),
      },
    }),
    [chartHeight, data, period, updateYAxisByVisibility, onSetExtremes, tooltipFormatter],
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
          options={aiOptions}
          chartRef={chartRef}
          constructorType="stockChart"
          containerProps={{
            style: { height: chartHeight, minHeight: chartHeight },
          }}
        />
      )}
    </div>
  );
};
