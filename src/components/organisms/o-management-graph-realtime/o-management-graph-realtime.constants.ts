import { MenuId } from "@/types";

export const REALTIME_MENU_ID = MenuId.PERFORMANCE;

export const DEFAULT_TIMING_HOURLY = 30;
export const DEFAULT_VIEW_TIME_DAYS = 7;
export const DEFAULT_VIEW_DAYS_MONTHS = 100;
export const DEFAULT_VIEW_MONTH_YEARS = 36;
// TODO: Replace defaults with backend configuration values when available.
export const DEFAULT_MANUAL_SCALE = 0;
export const DEFAULT_REFRESH_INTERVAL = 60;

export const DEFAULT_GRAPH_COLORS = [
  "var(--color-chart-1)",
  "var(--color-chart-2)",
  "var(--color-chart-3)",
  "var(--color-chart-4)",
  "var(--color-chart-5)",
];

export const DEFAULT_AVERAGE_COLORS = [
  "var(--color-chart-1)",
  "var(--color-chart-2)",
  "var(--color-chart-3)",
  "var(--color-chart-4)",
  "var(--color-chart-5)",
];

export const Y_AXIS_OFFSET_ADD_AI = 45;
export const Y_AXIS_OFFSET_ADD_PI = 60;
export const OPPOSITE_ARR = [false, true, false, true, false] as const;

export const REALTIME_AI_CHART_HEIGHT = 360;
export const REALTIME_AI_CHART_HEIGHT_WITH_PI = 280;
export const REALTIME_AI_CHART_MIN_HEIGHT = 260;
export const REALTIME_PI_CHART_HEIGHT = 360;
export const REALTIME_PI_CHART_HEIGHT_WITH_AI = 260;
export const REALTIME_PI_CHART_MIN_HEIGHT = 240;
export const REALTIME_PI_CHART_SPACING_TOP = 12;

export const REALTIME_AI_MIN_MARGIN = 120;
export const REALTIME_PI_MIN_MARGIN_LEFT = 130;
export const REALTIME_PI_MIN_MARGIN_RIGHT = 110;
export const REALTIME_CHART_MARGIN_OFFSET_BUFFER = 72;
export const REALTIME_CHART_NAVIGATOR_HEIGHT = 20;
export const REALTIME_CHART_SCROLLBAR_HEIGHT = 8;

export const REALTIME_POINT_CLASS_AI = "Ai";
export const REALTIME_POINT_CLASS_PI = "Pi";
