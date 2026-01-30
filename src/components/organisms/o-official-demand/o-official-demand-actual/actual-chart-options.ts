import type { ODActualData } from "@/types";
import type Highcharts from "highcharts";

interface Props {
  data: ODActualData;
  series: Highcharts.SeriesOptionsType[];
  onLegendItemClick: (index: number) => boolean;
}
export const getActualChartOptions = ({
  data,
  series,
  onLegendItemClick,
}: Props): Highcharts.Options => {
  return {
    chart: {
      type: "column",
      backgroundColor: "transparent",
      height: 384,
      marginTop: 64,
      marginRight: 0,
      marginLeft: 74,
    },
    credits: {
      enabled: false,
    },
    title: {
      text: "",
    },
    legend: {
      enabled: true,
      borderRadius: 0,
      borderWidth: 0,
      floating: true,
      layout: "horizontal",
      align: "right",
      verticalAlign: "top",
      x: 0,
      y: 0,
      shadow: false,
      itemStyle: {
        fontSize: "12px",
        color: "var(--secondary-foreground)",
      },
    },
    xAxis: {
      categories: data.arrayActualHH,
      crosshair: true,
      lineColor: "var(--color-gray-200)",
      gridLineWidth: 0,
      labels: {
        style: {
          fontSize: "12px",
          color: "var(--secondary-foreground)",
        },
        step: 1,
      },
      tickInterval: 2,
    },
    yAxis: {
      min: 0,
      lineColor: "#000000",
      lineWidth: 0,
      title: {
        text: data?.unitActual ?? "",
        style: {
          fontSize: "11px",
        },
        align: "high",
        x: 30,
        y: -20,
        rotation: 0,
      },
      labels: {
        formatter: function () {
          return this.value + "";
        },
        style: {
          fontSize: "12px",
          color: "var(--secondary-foreground)",
        },
      },
    },
    tooltip: {
      borderRadius: 0,
      shared: true,
      backgroundColor: "#FFFFFF",
      borderColor: "#000000",
      borderWidth: 1,
      style: {
        fontSize: "11px",
      },
      formatter: function () {
        let tooltip = `<b>${this.x}</b>時<br/>`;
        this.points?.forEach((point) => {
          tooltip += `
          <span style="color:${point.color}">●</span>
          ${point.series.name}:
          <b>${point.y}${data.unitActual}</b><br/>
        `;
        });

        return tooltip;
      },
    },
    plotOptions: {
      series: {
        animation: false,
        events: {
          legendItemClick: function () {
            const id = this.index;
            return onLegendItemClick(id);
          },
        },
      },
    },
    series,
  };
};
