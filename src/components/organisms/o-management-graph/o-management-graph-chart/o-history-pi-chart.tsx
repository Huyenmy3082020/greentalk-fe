import Highcharts from "highcharts/highstock";
import React from "react";

import { adjustHistoryYAxisOffset } from "../o-management-graph-history/o-management-graph-history.helper";

import type { MGChartBuildOutput, MGPeriodType } from "@/types";
import type HighchartsReact from "highcharts-react-official";

import { AChartWrapper } from "@/components/atoms/a-chart";

type ManagementGraphHistoryPiChartProps = {
  chartRef: React.RefObject<HighchartsReact.RefObject | null>;
  data: MGChartBuildOutput["pi"];
  hasAi: boolean;
  period: MGPeriodType;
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

export const OGraphHistoryPiChart = ({
  chartRef,
  data,
  hasAi,
  period,
  onSetExtremes,
}: ManagementGraphHistoryPiChartProps) => {
  const updateYAxisByVisibility = React.useCallback(
    (chart: Highcharts.Chart) => {
      const totalUnits = data.units.length;
      if (totalUnits === 0) return;

      const yAxisView: boolean[] = [];
      for (let i = 0; i < totalUnits; i++) {
        yAxisView.push(Boolean(chart.series[i]?.visible));
      }

      const offsets = adjustHistoryYAxisOffset(data.units, yAxisView, true, 60);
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
    [data.units],
  );

  const piOptions: Highcharts.Options = React.useMemo(
    () => ({
      title: { text: "" },
      chart: {
        animation: false,
        spacingTop: 12,
        height: hasAi ? 320 : 460,
        marginLeft: 130,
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
    }),
    [data, hasAi, onSetExtremes, period, updateYAxisByVisibility],
  );

  return (
    <AChartWrapper
      highcharts={Highcharts}
      options={piOptions}
      chartRef={chartRef}
      className="min-h-[320px]"
    />
  );
};
