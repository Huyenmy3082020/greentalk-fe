import { renderToStaticMarkup } from "react-dom/server";

import type { ODActualData } from "@/types";
import type Highcharts from "highcharts";

import { AChartTooltip } from "@/components/atoms/a-chart";
interface Props {
  data: ODActualData;
  categories?: string[];
  series: Highcharts.SeriesOptionsType[];
  onLegendItemClick: (index: number) => boolean;
}
export const getActualChartOptions = ({
  data,
  series,
  categories,
  onLegendItemClick,
}: Props): Highcharts.Options => {
  return {
    chart: {
      type: "column",
      backgroundColor: "transparent",
      height: 430,
      marginTop: 84,
      marginRight: 0,
      marginLeft: 74,
      style: {
        fontFamily: '"Noto Sans JP", sans-serif',
        fontSize: "12px",
      },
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
      categories,
      lineColor: "var(--color-gray-200)",
      gridLineWidth: 0,
      labels: {
        style: {
          fontSize: "12px",
          color: "var(--secondary-foreground)",
        },
      },
      tickInterval: 2,
      minTickInterval: 2,
      crosshair: true,
    },
    yAxis: {
      min: 0,
      lineWidth: 0,
      title: {
        text: data?.unitActual ? `(${data?.unitActual})` : "()",
        style: {
          fontSize: "12px",
          color: "var(--color-secondary-foreground)",
        },
        align: "low",
        rotation: 0,
        offset: 30,
      },
      labels: {
        style: {
          fontSize: "12px",
          color: "var(--secondary-foreground)",
        },
        autoRotation: [-45, -90],
      },
      showFirstLabel: false,
    },
    tooltip: {
      shared: true,
      useHTML: true,
      backgroundColor: "transparent",
      borderWidth: 0,
      shadow: false,
      formatter: function () {
        const items =
          this.points?.map((p) => ({
            name: p.series.name,
            value: p.y as number,
            color: p.color as string,
          })) ?? [];
        return renderToStaticMarkup(
          <AChartTooltip title={`${this.category}`} items={items} unit={data.unitActual} />,
        );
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
