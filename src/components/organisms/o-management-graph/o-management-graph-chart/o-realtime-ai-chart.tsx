import Highcharts from "highcharts/highstock";
import HighchartsReact from "highcharts-react-official";
import React from "react";

import { adjustYOffset } from "../o-management-graph-realtime/o-management-graph-realtime.helper";

import type { MGChartBuildOutput, MGRealTimeTickModeType } from "@/types";

type ManagementGraphAiChartProps = {
  chartRef: React.RefObject<HighchartsReact.RefObject | null>;
  data: MGChartBuildOutput["ai"];
  hasPi: boolean;
  tickMode: MGRealTimeTickModeType;
  onSetExtremes: Highcharts.XAxisEventsOptions["setExtremes"];
};

export const ORealtimeAiChart = ({
  chartRef,
  data,
  hasPi,
  tickMode,
  onSetExtremes,
}: ManagementGraphAiChartProps) => {
  const aiOptions: Highcharts.Options = React.useMemo(
    () => ({
      title: { text: "" },
      chart: {
        animation: false,
        spacingTop: 16,
        height: hasPi ? 280 : 360,
        backgroundColor: "transparent",
      },
      credits: { enabled: false },
      navigator: { height: 20 },
      rangeSelector: { enabled: false },
      legend: {
        enabled: true,
        align: "right",
        verticalAlign: "top",
        layout: "horizontal",
        itemStyle: { fontSize: "12px" },
      },
      tooltip: {
        enabled: true,
        backgroundColor: "#ffffff",
        borderColor: "#000000",
        borderWidth: 1,
        xDateFormat: "%Y-%m-%d %H:%M",
      },
      xAxis: {
        type: "datetime",
        dateTimeLabelFormats: {
          second: "%y-%m-%d<br/>%H:%M:%S",
          minute: "%y-%m-%d<br/>%H:%M",
          hour: "%y-%m-%d<br/>%H:%M",
          day: "%y-%m-%d<br/>%H:%M",
          week: "%Y-%m-%d<br/>　",
          month: "%Y-%m<br/>　",
          year: "%Y<br/>　",
        },
        events: {
          setExtremes: onSetExtremes,
        },
      },
      yAxis: data.yAxis,
      plotOptions: {
        line: {
          marker: { symbol: "circle", radius: 4, enabled: true },
        },
        column: {
          stacking: "normal",
        },
        series: {
          events: {
            legendItemClick: function (this: Highcharts.Series) {
              const totalUnits = data.units.length;
              if (totalUnits === 0) return;
              const chart = this.chart;
              const index = this.index;
              const visible = !this.visible;

              const yAxisView: boolean[] = [];
              for (let i = 0; i < totalUnits * 2; i += 2) {
                if (index === i) {
                  yAxisView.push(visible || chart.series[i + 1]?.visible);
                } else if (index === i + 1) {
                  yAxisView.push(chart.series[i]?.visible || visible);
                } else {
                  yAxisView.push(chart.series[i]?.visible || chart.series[i + 1]?.visible);
                }
              }

              const offsets = adjustYOffset(data.units, yAxisView, tickMode === "unit", 45);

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
    [data, hasPi, onSetExtremes, tickMode],
  );

  return (
    <div className="min-h-[260px]">
      <HighchartsReact highcharts={Highcharts} options={aiOptions} ref={chartRef} />
    </div>
  );
};
