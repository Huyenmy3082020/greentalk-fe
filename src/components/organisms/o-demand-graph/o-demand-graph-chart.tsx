import Highcharts from "highcharts";
import HighchartsReact from "highcharts-react-official";
import { useTranslation } from "react-i18next";

import { getDemandGraphSeries } from "./demand-chart.helper";

import type { DemandComputedSums } from "./demand-helper";
import type { DemandGraphDuration, DemandTimeResponse } from "@/types/demand.types";

interface ODemandGraphChartProps {
  duration?: DemandGraphDuration;
  data?: DemandTimeResponse;
  computedSums?: DemandComputedSums;
}

export const ODemandGraphChart = ({ data, computedSums }: ODemandGraphChartProps) => {
  const { t } = useTranslation(["list", "demand-graph"]);

  const options: Highcharts.Options = {
    chart: {
      type: "column",
      height: 420,
      backgroundColor: "transparent",
      style: {
        fontFamily: "Noto Sans JP, sans-serif",
      },
    },
    title: {
      text: undefined,
    },
    credits: {
      enabled: false,
    },
    xAxis: {
      categories: data?.arrayDemandHHMM,
      tickInterval: 5,
      crosshair: true,
      gridLineWidth: 0,
      lineColor: "var(--border)",
      tickColor: "var(--border)",
      labels: {
        style: {
          fontSize: "12px",
          color: "var(--muted-foreground)",
        },
      },
    },
    yAxis: {
      title: {
        text: undefined,
      },
      labels: {
        formatter: function () {
          const val = Number(this.value);
          return val >= 1000 ? `${val / 1000}k` : String(val);
        },
        style: {
          fontSize: "12px",
          color: "var(--muted-foreground)",
        },
      },
      gridLineColor: "var(--muted)",
      min: 0,
    },
    tooltip: {
      shared: true,
    },
    legend: {
      align: "right",
      verticalAlign: "top",
      layout: "horizontal",
      width: "50%",
      itemStyle: {
        fontSize: "12px",
        color: "var(--foreground)",
        fontWeight: "normal",
      },
      symbolRadius: 6,
      symbolWidth: 14,
      symbolHeight: 14,
      itemDistance: 20,
    },
    plotOptions: {
      column: {
        stacking: "normal",
        borderWidth: 0,
        pointPadding: 0.1,
        groupPadding: 0.15,
        maxPointWidth: 16,
      },
      spline: {
        marker: {
          enabled: true,
          radius: 5,
        },
        lineWidth: 2,
      },
      line: {
        marker: {
          enabled: true,
          radius: 4,
        },
        lineWidth: 2,
      },
    },
    series: getDemandGraphSeries({
      t,
      data,
      computedSums,
      // [MOCK] Để test alert levels, đổi thành: visiblePointCount: 1,
      visiblePointCount: data?.arrayPointName?.length ?? 0,
    }),
  };

  return (
    <div className="w-full">
      <HighchartsReact highcharts={Highcharts} options={options} />
    </div>
  );
};
