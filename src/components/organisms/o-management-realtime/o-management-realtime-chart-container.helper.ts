import {
  REALTIME_NON_USER_ZOOM_TRIGGER_LIST,
  REALTIME_ZOOM_MATCH_EPSILON_MS,
  REALTIME_ZOOM_SYNC_TRIGGER_SUFFIX,
} from "./o-management-realtime.constant";

import type Highcharts from "highcharts/highstock";

import {
  MGRealTimePeriod,
  MGRealTimeZoom,
  type MGRealTimePeriodType,
  type MGRealTimeZoomOption,
  type MGRealTimeVisibleAxisRange,
} from "@/types";

const toFiniteNumber = (value: unknown): number | null => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};

/**
 * Extract Highcharts setExtremes trigger as a normalized string.
 */
export const getSetExtremesTrigger = (event: Highcharts.AxisSetExtremesEventObject): string => {
  const trigger = (event as { trigger?: unknown }).trigger;
  return typeof trigger === "string" ? trigger : "";
};

/**
 * Check whether a setExtremes trigger comes from user interaction.
 */
export const isUserZoomTrigger = (trigger: string): boolean => {
  if (!trigger) return false;
  if (REALTIME_NON_USER_ZOOM_TRIGGER_LIST.some((value) => value === trigger)) return false;
  return !trigger.endsWith(REALTIME_ZOOM_SYNC_TRIGGER_SUFFIX);
};

/**
 * Convert min/max values to a valid visible axis range.
 */
export const toVisibleAxisRange = (
  min: unknown,
  max: unknown,
): MGRealTimeVisibleAxisRange | null => {
  const minValue = toFiniteNumber(min);
  const maxValue = toFiniteNumber(max);

  if (minValue === null || maxValue === null || minValue >= maxValue) {
    return null;
  }

  return { min: minValue, max: maxValue };
};

/**
 * Read visible range directly from the setExtremes event payload.
 */
export const getEventVisibleAxisRange = (
  event: Highcharts.AxisSetExtremesEventObject,
): MGRealTimeVisibleAxisRange | null => {
  return toVisibleAxisRange(event.min, event.max);
};

/**
 * Read current visible range from event target axis.
 */
export const getCurrentVisibleAxisRange = (
  event: Highcharts.AxisSetExtremesEventObject,
): MGRealTimeVisibleAxisRange | null => {
  const axis = (event as { target?: unknown }).target as Highcharts.Axis | undefined;
  if (!axis || typeof axis.getExtremes !== "function") return null;

  const extremes = axis.getExtremes();
  return toVisibleAxisRange(extremes.min, extremes.max);
};

/**
 * Resolve visible range preferring setExtremes event min/max over current axis values.
 */
export const getResolvedVisibleAxisRange = (
  event: Highcharts.AxisSetExtremesEventObject,
): MGRealTimeVisibleAxisRange | null => {
  return getEventVisibleAxisRange(event) ?? getCurrentVisibleAxisRange(event);
};

/**
 * Get full extremes object from the event target axis.
 */
export const getAxisExtremesFromEvent = (
  event: Highcharts.AxisSetExtremesEventObject,
): (Highcharts.ExtremesObject & { dataMin?: number; dataMax?: number }) | null => {
  const axis = (event as { target?: unknown }).target as Highcharts.Axis | undefined;
  if (!axis || typeof axis.getExtremes !== "function") return null;

  return axis.getExtremes() as Highcharts.ExtremesObject & { dataMin?: number; dataMax?: number };
};

/**
 * Calculate lower bound from zoom option and right anchor timestamp.
 */
export const getZoomRangeMin = (max: number, option: MGRealTimeZoomOption): number => {
  const target = new Date(max);

  if (option.type === MGRealTimeZoom.MINUTE) {
    target.setMinutes(target.getMinutes() - option.count);
    return target.getTime();
  }

  if (option.type === MGRealTimeZoom.DAY) {
    target.setDate(target.getDate() - option.count);
    return target.getTime();
  }

  if (option.type === MGRealTimeZoom.WEEK) {
    target.setDate(target.getDate() - option.count * 7);
    return target.getTime();
  }

  if (option.type === MGRealTimeZoom.MONTH) {
    target.setMonth(target.getMonth() - option.count);
    return target.getTime();
  }

  target.setFullYear(target.getFullYear() - option.count);
  return target.getTime();
};

/**
 * Check whether current axis range still matches the active zoom preset.
 */
export const isRangeMatchingZoomOption = ({
  activeZoomOption,
  nextRange,
  fullRangeMin,
  fullRangeMax,
  period,
  zoomOptions,
}: {
  activeZoomOption: MGRealTimeZoomOption;
  nextRange: MGRealTimeVisibleAxisRange;
  fullRangeMin: number | null;
  fullRangeMax: number | null;
  period: MGRealTimePeriodType;
  zoomOptions: MGRealTimeZoomOption[];
}): boolean => {
  const isLargestPreset = zoomOptions[zoomOptions.length - 1]?.key === activeZoomOption.key;

  if (
    period === MGRealTimePeriod.TIME &&
    isLargestPreset &&
    fullRangeMin !== null &&
    fullRangeMax !== null
  ) {
    const isFullRangeMatch =
      Math.abs(nextRange.min - fullRangeMin) <= REALTIME_ZOOM_MATCH_EPSILON_MS &&
      Math.abs(nextRange.max - fullRangeMax) <= REALTIME_ZOOM_MATCH_EPSILON_MS;

    if (isFullRangeMatch) return true;
  }

  let expectedMin = getZoomRangeMin(nextRange.max, activeZoomOption);
  if (!Number.isFinite(expectedMin)) return false;

  if (fullRangeMin !== null) {
    expectedMin = Math.max(fullRangeMin, expectedMin);
    if (expectedMin >= nextRange.max) expectedMin = fullRangeMin;
  }

  return Math.abs(nextRange.min - expectedMin) <= REALTIME_ZOOM_MATCH_EPSILON_MS;
};
