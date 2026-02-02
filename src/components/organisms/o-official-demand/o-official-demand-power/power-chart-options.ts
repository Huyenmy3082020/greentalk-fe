import Highcharts from "highcharts/highstock";

import { type ODPowerData, type ODProcessedPowerData } from "@/types";

interface Props {
  data: ODPowerData | null;
  processedData: ODProcessedPowerData;
}

Highcharts.SVGRenderer.prototype.symbols.navigatorHandleRounded = function (
  x: number,
  y: number,
  w: number,
  h: number,
) {
  const cx = x + w / 2;
  const circleRadius = w / 1.5;
  const stemWidth = Math.max(2, w * 0.25);

  const circleBottomY = y + circleRadius * 2;
  const stemTopY = circleBottomY;
  const stemBottomY = y + h;

  return [
    // Circle
    "M",
    cx,
    y,
    "A",
    circleRadius,
    circleRadius,
    0,
    1,
    1,
    cx,
    y + circleRadius * 2,
    "A",
    circleRadius,
    circleRadius,
    0,
    1,
    1,
    cx,
    y,
    "Z",

    // Stem
    "M",
    cx - stemWidth / 2,
    stemTopY,
    "L",
    cx + stemWidth / 2,
    stemTopY,
    "L",
    cx + stemWidth / 2,
    stemBottomY - 3,
    "L",
    cx - stemWidth / 2,
    stemBottomY - 3,
    "Z",
  ];
};

export const getPowerChartOptions = ({ data, processedData }: Props): Highcharts.Options => {
  // Main series data
  const mainSeriesData = processedData.dataPoints.map((point) => [point.timestamp, point.value]);
  return {
    credits: { enabled: false },
    chart: {
      type: "column",
      height: 430,
      backgroundColor: "transparent",
      style: {
        fontFamily: "inherit",
      },
      zooming: {
        type: "x",
      },
      panning: {
        enabled: true,
        type: "x",
      },
      panKey: "shift",
    },
    title: { text: "" },
    xAxis: {
      type: "datetime",
      gridLineWidth: 0,
      labels: {
        style: {
          fontSize: "12px",
          color: "var(--secondary-foreground)",
        },
      },
      lineColor: "hsl(var(--border))",
      tickColor: "hsl(var(--border))",
      crosshair: true,
      // Date time label formats from old JS
      dateTimeLabelFormats: {
        second: "%y-%m-%d<br/>%H:%M:%S",
        minute: "%y-%m-%d<br/>%H:%M",
        hour: "%m-%d<br/>%H時",
        day: "%m-%d<br/>%H時",
        week: "%Y-%m-%d",
        month: "%Y-%m",
        year: "%Y",
      },
    },
    yAxis: {
      title: { text: "" },
      labels: {
        formatter: function () {
          return this.value + (data?.unitElectric ?? "");
        },
      },
    },
    legend: {
      enabled: false,
    },

    tooltip: {
      enabled: true,
      backgroundColor: "#FFFFFF",
      borderColor: "#000000",
      borderWidth: 1,
      xDateFormat: "%m-%d %H時",
      style: {
        fontSize: "9pt",
      },
      pointFormatter: function () {
        return `<b>${this.y}${data?.unitElectric}</b>`;
      },
    },

    plotOptions: {
      column: {
        borderRadius: 2,
        stacking: "normal",
        pointPadding: 0,
        groupPadding: 0.1,
      },
      series: {
        dataGrouping: {
          enabled: false,
        },
      },
    },

    series: [
      {
        type: "column",
        name: data?.pointName ?? "",
        color: "var(--color-blue-500)",
        data: mainSeriesData,
        borderWidth: 1,
        borderColor: "var(--color-blue-100)",
      },
      // ...flagSeries,
    ],

    navigator: {
      enabled: true,
      height: 28,
      series: {
        type: "areaspline",
        color: "var(--color-red-500)",
        fillColor: "var(--color-gray-200)",
        lineWidth: 0,
      },
      xAxis: {
        labels: {
          style: {
            fontSize: "12px",
            color: "hsl(var(--muted-foreground))",
          },
        },
      },
      handles: {
        backgroundColor: "var(--color-blue-500)",
        borderColor: "var(--color-blue-200)",
        symbols: ["navigatorHandleRounded", "navigatorHandleRounded"],
        // height: 36,
      },
      outlineColor: "transparent",
      outlineWidth: 0,
      maskFill: "rgba(59,130,246,0.15)",
    },
    scrollbar: {
      enabled: true,
      barBorderWidth: 0,
      barBackgroundColor: "var(--color-gray-400)",
      trackBackgroundColor: "var(--color-gray-100)",
      trackBorderWidth: 0,
      margin: 8,
    },
  };
};
