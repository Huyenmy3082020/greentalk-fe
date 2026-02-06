import Highcharts from "highcharts/highstock";

import { type ODPowerData } from "@/types";

interface Props {
  data?: ODPowerData;
  extremes: {
    min?: number;
    max?: number;
  };
  series: Highcharts.SeriesOptionsType[];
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

export const getPowerChartOptions = ({ data, extremes, series }: Props): Highcharts.Options => {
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
        mouseWheel: {
          enabled: false,
        },
      },
      panning: {
        enabled: true,
        type: "x",
      },
      panKey: "shift",
      marginLeft: 80,
      animation: false,
    },
    title: { text: "" },
    xAxis: {
      type: "datetime",
      min: extremes?.min,
      max: extremes?.max,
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
      min: 0,
      lineWidth: 0,
      title: {
        text: data?.unitElectric ?? "",
        style: {
          fontSize: "12px",
          color: "var(--color-secondary-foreground)",
        },
        align: "high",
        x: 30,
        y: -10,
        rotation: 0,
      },
      labels: {
        style: {
          fontSize: "12px",
          color: "var(--secondary-foreground)",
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
      animation: false,
    },

    plotOptions: {
      column: {
        borderRadius: 2,
        stacking: "normal",
        pointPadding: 0,
        groupPadding: 0.1,
        animation: false,
      },
      series: {
        dataGrouping: {
          enabled: false,
          forced: false,
          units: [
            ["hour", [1, 2, 6, 12]],
            ["day", [1]],
          ],
        },
        animation: false,
      },
    },

    series,
    navigator: {
      enabled: true,
      accessibility: {
        enabled: true,
      },
      adaptToUpdatedData: false,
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
        height: 36,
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
