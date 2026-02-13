import Highcharts from "highcharts/highstock";
import HighchartsReact from "highcharts-react-official";
import React from "react";

import { adjustYOffset } from "../o-management-graph-realtime/o-management-graph-realtime.helper";

import type { MGChartBuildOutput } from "@/types";

type ManagementGraphPiChartProps = {
  chartRef: React.RefObject<HighchartsReact.RefObject | null>;
  data: MGChartBuildOutput["pi"];
  hasAi: boolean;
  onSetExtremes: Highcharts.XAxisEventsOptions["setExtremes"];
};

export const ORealTimePiChart = ({
  chartRef,
  data,
  hasAi,
  onSetExtremes,
}: ManagementGraphPiChartProps) => {
  const piOptions: Highcharts.Options = React.useMemo(
    () => ({
      title: { text: "" },
      chart: {
        animation: false,
        spacingTop: 16,
        height: hasAi ? 260 : 360,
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
              for (let i = 0; i < totalUnits; i++) {
                if (index === i) {
                  yAxisView.push(visible);
                } else {
                  yAxisView.push(chart.series[i]?.visible ?? false);
                }
              }

              const offsets = adjustYOffset(data.units, yAxisView, true, 60);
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
    [data, hasAi, onSetExtremes],
  );

  return (
    <div className="min-h-[240px]">
      <HighchartsReact highcharts={Highcharts} options={piOptions} ref={chartRef} />
    </div>
  );
};
