import Highcharts from "highcharts/highstock";
import React from "react";

import { adjustHistoryYAxisOffset } from "../o-management-graph-history/o-management-graph-history.helper";

import type { MGChartBuildOutput, MGPeriodType, MGRealTimeTickModeType } from "@/types";
import type HighchartsReact from "highcharts-react-official";

import { AChartWrapper } from "@/components/atoms/a-chart";

type ManagementGraphHistoryAiChartProps = {
  chartRef: React.RefObject<HighchartsReact.RefObject | null>;
  data: MGChartBuildOutput["ai"];
  hasPi: boolean;
  period: MGPeriodType;
  tickMode: MGRealTimeTickModeType;
  onSetExtremes: Highcharts.XAxisEventsOptions["setExtremes"];
};

const getDateTimeLabelFormats = (
  period: MGPeriodType,
): Highcharts.AxisDateTimeLabelFormatsOptions => {
  if (period === "time") {
    return {
      second: "%H:%M",
      minute: "%H:%M",
      hour: "%H",
      day: "%H",
      week: "%H",
      month: "%H",
      year: "%H",
    };
  }

  if (period === "day") {
    return {
      second: "%d",
      minute: "%d",
      hour: "%d",
      day: "%d",
      week: "%d",
      month: "%d",
      year: "%d",
    };
  }

  return {
    second: "%m",
    minute: "%m",
    hour: "%m",
    day: "%m",
    week: "%m",
    month: "%m",
    year: "%m",
  };
};

export const OGraphHistoryAiChart = ({
  chartRef,
  data,
  hasPi,
  period,
  tickMode,
  onSetExtremes,
}: ManagementGraphHistoryAiChartProps) => {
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

      const offsets = adjustHistoryYAxisOffset(data.units, yAxisView, tickMode === "unit", 45);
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

      chart.redraw();
    },
    [data.units, tickMode],
  );

  const aiOptions: Highcharts.Options = React.useMemo(
    () => ({
      title: { text: "" },
      chart: {
        animation: false,
        spacingTop: 12,
        height: hasPi ? 320 : 460,
        marginLeft: 120,
        marginRight: 110,
        backgroundColor: "transparent",
        events: {
          load: function load() {
            updateYAxisByVisibility(this);
          },
        },
      },
      credits: { enabled: false },
      navigator: {
        height: 18,
        maskFill: "var(--color-blue-100)",
        series: {
          color: "var(--color-blue-500)",
          lineColor: "var(--color-blue-500)",
          fillOpacity: 0.15,
        },
      },
      rangeSelector: { enabled: false },
      scrollbar: {
        barBackgroundColor: "var(--color-slate-400)",
        barBorderRadius: 4,
        barBorderWidth: 0,
        rifleColor: "var(--color-slate-400)",
        trackBackgroundColor: "var(--color-gray-200)",
        trackBorderColor: "var(--color-gray-200)",
      },
      legend: {
        enabled: true,
        align: "right",
        verticalAlign: "top",
        layout: "horizontal",
        itemStyle: { fontSize: "12px", color: "var(--color-slate-600)" },
      },
      tooltip: {
        enabled: true,
        backgroundColor: "var(--color-white)",
        borderColor: "var(--color-gray-300)",
        borderWidth: 1,
        xDateFormat: "%Y-%m-%d %H:%M",
      },
      xAxis: {
        type: "datetime",
        lineColor: "var(--color-gray-200)",
        tickColor: "var(--color-gray-200)",
        dateTimeLabelFormats: getDateTimeLabelFormats(period),
        labels: {
          style: {
            color: "var(--color-slate-500)",
            fontSize: "12px",
          },
        },
        events: {
          setExtremes: onSetExtremes,
        },
      },
      yAxis: data.yAxis,
      plotOptions: {
        candlestick: {
          lineColor: "var(--color-blue-400)",
          upLineColor: "var(--color-blue-400)",
          color: "var(--color-blue-200)",
          upColor: "var(--color-blue-200)",
        },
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
    }),
    [data, hasPi, onSetExtremes, period, updateYAxisByVisibility],
  );

  return (
    <AChartWrapper
      highcharts={Highcharts}
      options={aiOptions}
      chartRef={chartRef}
      className="min-h-[320px]"
    />
  );
};
