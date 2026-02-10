import Highcharts from "highcharts/highstock";
import { renderToStaticMarkup } from "react-dom/server";

import type { TFunction } from "i18next";

import { AChartTooltip } from "@/components/atoms/a-chart";
import { formatDateTime, getDateLocale } from "@/lib/helpers";
import { type ODProcessedPowerData } from "@/types";

interface Props {
  t: TFunction;
  language: string;
  data?: ODProcessedPowerData;
  series: Highcharts.SeriesOptionsType[];
  extremes?: {
    min?: number;
    max?: number;
  };
}

// Highcharts.setOptions({
//   global: { useUTC: false } as Highcharts.GlobalOptions,
// });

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

const formatNavigatorLabel = (value: number, language: string) => {
  try {
    return new Intl.DateTimeFormat(language, { month: "short", day: "numeric" }).format(
      new Date(value),
    );
  } catch {
    return formatDateTime(value, "MONTH_DATE");
  }
};

export const getPowerChartOptions = ({
  t,
  data,
  series,
  extremes,
  language,
}: Props): Highcharts.Options => {
  const locale = getDateLocale(language);
  return {
    credits: { enabled: false },
    title: { text: undefined },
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
    xAxis: {
      type: "datetime",
      min: extremes?.min ?? null,
      max: extremes?.max ?? null,
      gridLineWidth: 0,
      lineWidth: 0,
      tickLength: 0,
      labels: {
        style: {
          fontSize: "12px",
          color: "var(--secondary-foreground)",
        },
        autoRotation: [0],
        formatter() {
          return (
            formatDateTime(this.value as number, "MONTH_DATE", locale) +
            " " +
            formatDateTime(this.value as number, "HOUR", locale) +
            t("hour")
          );
        },
      },
    },
    yAxis: {
      min: 0,
      lineWidth: 0,
      title: {
        text: data?.unit ?? "",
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
      shared: true,
      useHTML: true,
      enabled: true,
      backgroundColor: "transparent",
      borderWidth: 0,
      shadow: false,
      animation: false,
      formatter: function () {
        const items =
          this.points?.map((p) => ({
            name: p.series.name,
            value: p.y as number,
            color: p.color as string,
          })) ?? [];
        const title = formatDateTime(this.category, "DISPLAY_WITH_TIME", locale);
        return renderToStaticMarkup(
          <AChartTooltip title={title} items={items} unit={data?.unit ?? ""} />,
        );
      },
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
          formatter() {
            return formatNavigatorLabel(this.value as number, language);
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
    rangeSelector: {
      enabled: false,
    },
  };
};
