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

type ManagementGraphHistoryPiChartProps = {
  chartRef: React.RefObject<HighchartsReact.RefObject | null>;
  data: MGHistoryChartOutput["pi"];
  period: MGHistoryPeriodType;
  onSetExtremes: Highcharts.XAxisEventsOptions["setExtremes"];
  hasAi?: boolean;
  isLoading?: boolean;
};

export const OManagementHistoryPiChart = ({
  chartRef,
  data,
  period,
  onSetExtremes,
  hasAi = false,
  isLoading,
}: ManagementGraphHistoryPiChartProps) => {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const shouldShowLoading = Boolean(isLoading) && data.series.length === 0;
  const chartHeight = hasAi ? PI_CHART_HEIGHT_SPLIT : PI_CHART_HEIGHT;

  const tooltipFormatter = React.useMemo(
    () =>
      buildHistoryPiTooltipFormatter({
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
        yAxisView.push(Boolean(chart.series[i]?.visible));
      }

      const offsets = adjustHistoryYAxisOffset(data.units, yAxisView, true, PI_Y_AXIS_OFFSET);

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
      rangeSelector: {
        enabled: false,
        verticalAlign: "top",
        floating: true,
        allButtonsActive: false,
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
          options={piOptions}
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
