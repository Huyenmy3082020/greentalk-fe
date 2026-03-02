import { renderToStaticMarkup } from "react-dom/server";

import { OD_POWER_CHART_HEIGHT, OD_POWER_HOUR_MS } from "./power-chart.constants";

import type Highcharts from "highcharts/highstock";
import type { TFunction } from "i18next";

import {
  AChartTooltip,
  getStockNavigatorOptions,
  getStockScrollbarOptions,
} from "@/components/atoms/a-chart";
import { formatDateTime } from "@/lib/helpers";
import { type ODProcessedPowerData } from "@/types";

export interface ODPowerChartCategory {
  timestamp: number;
  xAxisLabel: string;
  navigatorLabel: string;
  tooltipLabel: string;
}

interface Props {
  t: TFunction;
  data?: ODProcessedPowerData;
  series: Highcharts.SeriesOptionsType[];
  categories?: ODPowerChartCategory[];
  onSetExtremes: Highcharts.XAxisEventsOptions["afterSetExtremes"];
}

const formatTooltipTitle = (timestamp: number, hourLabel: string) =>
  `${formatDateTime(timestamp, "DISPLAY").replace(/-/g, "/")} ${formatDateTime(timestamp, "HOUR")}${hourLabel}`;

export const getPowerChartOptions = ({
  t,
  data,
  series,
  categories,
  onSetExtremes,
}: Props): Highcharts.Options => {
  const xAxisLabelByTimestamp = new Map<number, string>(
    categories?.map((item) => [item.timestamp, item.xAxisLabel]) ?? [],
  );
  const navigatorLabelByTimestamp = new Map<number, string>(
    categories?.map((item) => [item.timestamp, item.navigatorLabel]) ?? [],
  );
  const tooltipLabelByTimestamp = new Map<number, string>(
    categories?.map((item) => [item.timestamp, item.tooltipLabel]) ?? [],
  );
  const yAxisMaxValue = Math.max(...(data?.seriesData?.map((item) => Number(item[1] ?? 0)) ?? [0]));

  return {
    credits: { enabled: false },
    title: { text: undefined },
    chart: {
      type: "column",
      height: OD_POWER_CHART_HEIGHT,
      backgroundColor: "transparent",
      style: {
        fontFamily: '"Noto Sans JP", sans-serif',
        fontSize: "12px",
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
      labels: {
        useHTML: true,
        style: {
          fontSize: "12px",
          color: "var(--secondary-foreground)",
        },
        autoRotation: [-45, -90],
        staggerLines: 1,
        formatter: function () {
          const value = Number(this.value ?? 0);
          const category = xAxisLabelByTimestamp.get(value);
          if (category) return category;

          const date = formatDateTime(value, "MONTH_DATE");
          const hour = formatDateTime(value, "HOUR");

          return `${date}<br/>${hour}${t("hour")}`;
        },
      },
      events: {
        afterSetExtremes: onSetExtremes,
      },
    },
    yAxis: {
      min: 0,
      max: yAxisMaxValue <= 0 ? 1 : undefined,
      opposite: false,
      lineWidth: 0,
      title: {
        text: data?.unit ? `(${data?.unit})` : "()",
        style: {
          fontSize: "12px",
          color: "var(--color-secondary-foreground)",
        },
        align: "low",
        rotation: 0,
        textAlign: "left",
        x: 0,
        y: 0,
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
        const timestamp = Number(this.x ?? this.points?.[0]?.x ?? this.category ?? 0);
        const title =
          tooltipLabelByTimestamp.get(timestamp) ?? formatTooltipTitle(timestamp, t("hour"));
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
    navigator: getStockNavigatorOptions({
      labelFormatter: (value) =>
        navigatorLabelByTimestamp.get(value) ?? formatDateTime(value, "MONTH_DATE"),
      showFirstLabel: true,
      showLastLabel: true,
    }),
    scrollbar: getStockScrollbarOptions({}),
    rangeSelector: {
      enabled: false,
    },
  };
};
