import {
  LIVE_REDRAW_POINT_THRESHOLD,
  Y_AXIS_LABEL_GUTTER,
  Y_AXIS_MIN_MARGIN,
} from "./o-management-realtime.constant";

import type { XAxisProps } from "@highcharts/react/options/XAxis";
import type Highcharts from "highcharts/highstock";

import { getStockNavigatorOptions, getStockScrollbarOptions } from "@/components/atoms/a-chart";
import { MGRealTimePeriod, type MGRealTimePeriodType } from "@/types";

export const chartDateTimeLabelFormats: NonNullable<XAxisProps["dateTimeLabelFormats"]> = {
  second: { main: "%y-%m-%d<br/>%H:%M:%S" },
  minute: { main: "%y-%m-%d<br/>%H:%M" },
  hour: { main: "%y-%m-%d<br/>%H:%M" },
  day: { main: "%y-%m-%d<br/>%H:%M" },
  week: { main: "%Y-%m-%d<br/> " },
  month: { main: "%Y-%m<br/> " },
  year: { main: "%Y<br/> " },
};

/**
 * Resolve the smallest X-axis label interval for each realtime period.
 */
export const getMinTickInterval = (period: MGRealTimePeriodType): number => {
  if (period === MGRealTimePeriod.TIME) return 60 * 60 * 1000;
  if (period === MGRealTimePeriod.DAY) return 24 * 60 * 60 * 1000;
  return 30 * 24 * 60 * 60 * 1000;
};

/**
 * Build dynamic chart margins based on Y-axis offsets on left/right sides.
 */
export const resolveChartMargins = (
  yAxisOptions: Array<Highcharts.YAxisOptions | undefined>,
): { marginLeft: number; marginRight: number } => {
  let leftOffsetMax = 0;
  let rightOffsetMax = 0;

  for (const axis of yAxisOptions) {
    if (!axis) continue;
    const offset = Math.max(0, Number(axis.offset ?? 0));
    if (axis.opposite) rightOffsetMax = Math.max(rightOffsetMax, offset);
    else leftOffsetMax = Math.max(leftOffsetMax, offset);
  }

  return {
    marginLeft: Math.max(Y_AXIS_MIN_MARGIN, Y_AXIS_LABEL_GUTTER + leftOffsetMax),
    marginRight: Math.max(Y_AXIS_MIN_MARGIN, Y_AXIS_LABEL_GUTTER + rightOffsetMax),
  };
};

/**
 * Count visible data points used by navigator/scroll interactions.
 */
export const countInteractivePoints = (series: Highcharts.SeriesOptionsType[]): number => {
  let total = 0;

  for (const item of series) {
    const typed = item as { type?: string; data?: unknown[] };
    if (typed.type === "flags") continue;
    if (!Array.isArray(typed.data)) continue;
    total += typed.data.length;
  }

  return total;
};

/**
 * Decide whether live redraw on navigator/scrollbar should be enabled.
 */
export const shouldEnableLiveRedraw = (series: Highcharts.SeriesOptionsType[]): boolean => {
  return countInteractivePoints(series) <= LIVE_REDRAW_POINT_THRESHOLD;
};

/**
 * Create shared StockChart base options for realtime AI/PI charts.
 */
export const createRealtimeStockBaseOptions = ({
  chartHeight,
  marginLeft,
  marginRight,
  onChartLifecycle,
  liveRedraw,
}: {
  chartHeight: number;
  marginLeft: number;
  marginRight: number;
  onChartLifecycle?: (phase: "load" | "redraw") => void;
  liveRedraw: boolean;
}): Highcharts.Options => ({
  title: { text: "" },
  rangeSelector: { enabled: false },
  chart: {
    animation: false,
    spacingTop: 12,
    marginLeft,
    marginRight,
    height: chartHeight,
    backgroundColor: "transparent",
    zooming: {
      mouseWheel: {
        enabled: false,
      },
    },
    style: {
      fontFamily: "Noto Sans JP",
      fontSize: "16px",
    },
    events: {
      load() {
        onChartLifecycle?.("load");
      },
      redraw: () => onChartLifecycle?.("redraw"),
    },
  },
  boost: {
    enabled: true,
    allowForce: true,
    useGPUTranslations: true,
    seriesThreshold: 1,
  },
  accessibility: { enabled: false },
  credits: { enabled: false },
  navigator: {
    ...getStockNavigatorOptions({
      adaptToUpdatedData: true,
      showFirstLabel: true,
      showLastLabel: true,
    }),
    accessibility: { enabled: false },
  },
  scrollbar: {
    ...getStockScrollbarOptions({}),
    liveRedraw,
  },
  xAxis: {
    title: {
      style: { fontSize: "12px" },
    },
    labels: {
      style: {
        fontSize: "12px",
      },
    },
  },
  plotOptions: {
    line: {
      lineWidth: 2,
      marker: {
        symbol: "circle",
        radius: 4,
        fillColor: "var(--color-white)",
        lineWidth: 2,
        enabled: true,
      },
      findNearestPointBy: "x" as const,
      dataGrouping: {
        enabled: true,
        approximation: "average" as const,
        groupPixelWidth: 2,
      },
    },
    column: {
      stacking: "normal" as const,
      borderRadius: 0,
      borderWidth: 0,
      pointPadding: 0.08,
      dataGrouping: {
        enabled: true,
        approximation: "sum" as const,
        groupPixelWidth: 2,
      },
    },
    candlestick: {
      opacity: 0.5,
      dataGrouping: {
        enabled: true,
        approximation: "ohlc" as const,
        groupPixelWidth: 3,
      },
    },
    series: {
      animation: false,
      turboThreshold: 50000,
      cropThreshold: 1,
      boostThreshold: 1000,
      stickyTracking: true,
    },
    flags: {
      showInNavigator: false,
    },
  },
});
