import { renderToStaticMarkup } from "react-dom/server";

import { OD_POWER_CHART_HEIGHT, OD_POWER_HOUR_MS } from "./o-official-demand-power.constants";

import type Highcharts from "highcharts/highstock";
import type { TFunction } from "i18next";

import { AChartTooltip } from "@/components/atoms/a-chart";
import { formatDateTime, getDateLocale } from "@/lib/helpers";
import { type ODProcessedPowerData } from "@/types";

interface Props {
  t: TFunction;
  language: string;
  data?: ODProcessedPowerData;
  series: Highcharts.SeriesOptionsType[];
  onSetExtremes: Highcharts.XAxisEventsOptions["setExtremes"];
}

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
  onSetExtremes,
  language,
}: Props): Highcharts.Options => {
  const locale = getDateLocale(language);
  const yAxisMaxValue = Math.max(...(data?.seriesData?.map((item) => Number(item[1] ?? 0)) ?? [0]));

  return {
    credits: { enabled: false },
    title: { text: undefined },
    chart: {
      type: "column",
      height: OD_POWER_CHART_HEIGHT,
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
      marginTop: 24,
      marginLeft: 80,
      animation: false,
    },
    xAxis: {
      type: "datetime",
      ordinal: false,
      startOnTick: false,
      endOnTick: false,
      gridLineWidth: 0,
      lineWidth: 0,
      tickLength: 0,
      minTickInterval: OD_POWER_HOUR_MS,
      dateTimeLabelFormats: {
        second: "%y-%m-%d %H:%M:%S",
        minute: "%y-%m-%d %H:%M",
        hour: "%m-%d %H",
        day: "%m-%d %H",
        week: "%Y-%m-%d",
        month: "%Y-%m",
        year: "%Y",
      },
      labels: {
        style: {
          fontSize: "12px",
          color: "var(--secondary-foreground)",
        },
        autoRotation: [-45, -90],
        staggerLines: 1,
        formatter: function formatter() {
          const value = this.value as number;
          return `${formatDateTime(value, "MONTH_DATE", locale)} ${formatDateTime(
            value,
            "HOUR",
            locale,
          )}${t("hour")}`;
        },
      },
      events: {
        setExtremes: onSetExtremes,
      },
    },
    yAxis: {
      min: 0,
      max: yAxisMaxValue <= 0 ? 1 : undefined,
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
