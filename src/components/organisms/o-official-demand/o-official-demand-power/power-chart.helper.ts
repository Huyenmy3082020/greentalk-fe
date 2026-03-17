import {
  OD_POWER_CHART_HEIGHT,
  OD_POWER_EMPTY_WINDOW_DAYS,
  OD_POWER_HOUR_MS,
} from "./power-chart.constants";

import type { ODPowerData, ODPowerDateParts, ODPowerPoint, ODProcessedPowerData } from "@/types";
import type Highcharts from "highcharts/highstock";

/**
 * Parse a power data date string and return date parts used for timestamp conversion.
 * @param rawDate - Date string from backend payload.
 * @returns Parsed date parts used to build the chart timestamp.
 */
function splitDate(rawDate: string): ODPowerDateParts {
  return {
    year: parseInt(rawDate.substring(0, 4), 10),
    month: parseInt(rawDate.substring(5, 7), 10),
    day: parseInt(rawDate.substring(8, 10), 10),
    hour: parseInt(rawDate.substring(11, 13), 10),
    minute: parseInt(rawDate.substring(14, 16), 10),
  };
}

/**
 * Build an hourly zero-value range between two timestamps.
 * @param startMs - Start timestamp in milliseconds.
 * @param endMs - End timestamp in milliseconds.
 * @returns Hourly chart points initialized with zero values.
 */
function buildHourlyRange(startMs: number, endMs: number): ODPowerPoint[] {
  const points: ODPowerPoint[] = [];
  for (let ts = startMs; ts <= endMs; ts += OD_POWER_HOUR_MS) {
    points.push([ts, 0]);
  }
  return points;
}

/**
 * Convert backend date/value arrays into sorted unique hourly points.
 * @param dataDateList - Array of date strings from backend.
 * @param compensationData - Array of numeric values matching each date.
 * @returns Sorted and deduplicated hourly power points.
 */
function normalizePowerPoints(dataDateList: string[], compensationData: number[]): ODPowerPoint[] {
  const length = Math.min(dataDateList.length, compensationData.length);
  const rawPoints: ODPowerPoint[] = [];

  for (let index = 0; index < length; index++) {
    const rawDate = dataDateList[index];
    if (!rawDate) continue;

    const { year, month, day, hour } = splitDate(rawDate);
    const timestamp = new Date(year, month - 1, day, hour, 0, 0).getTime();
    if (!Number.isFinite(timestamp)) continue;

    rawPoints.push([timestamp, Number(compensationData[index] ?? 0)]);
  }

  rawPoints.sort((a, b) => a[0] - b[0]);

  const deduped: ODPowerPoint[] = [];
  for (const point of rawPoints) {
    const lastPoint = deduped[deduped.length - 1];
    if (lastPoint && lastPoint[0] === point[0]) {
      lastPoint[1] = point[1];
      continue;
    }
    deduped.push(point);
  }

  return deduped;
}

/**
 * Build default chart data when backend does not return valid power records.
 * @param pointName - Selected point name.
 * @param unit - Unit name for y-axis and tooltip.
 * @returns Zero-filled dataset for the fallback window.
 */
export function createEmptyChartData(pointName: string, unit: string): ODProcessedPowerData {
  const now = new Date();
  const start = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() - OD_POWER_EMPTY_WINDOW_DAYS,
    0,
    0,
    0,
  );
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 0, 0);

  return {
    seriesData: buildHourlyRange(start.getTime(), end.getTime()),
    lostDataTimestamps: [],
    pointName,
    unit,
  };
}

/**
 * Convert backend power payload to chart-ready series and missing-data flags.
 * @param data - Backend payload for official-demand power chart.
 * @param timingHourly - Hourly data timing threshold from backend settings.
 * @returns Processed chart series and missing timestamps.
 */
export function processPowerData(
  data: ODPowerData,
  timingHourly: number = 0,
  timestamp?: string,
): ODProcessedPowerData {
  const { pointName, arrayPulseDataHourlyDataDate, compensationData, unitElectric } = data;
  const now = timestamp ? new Date(timestamp.replace(" ", "T")) : new Date();

  if (!arrayPulseDataHourlyDataDate?.length || !compensationData?.length) {
    return createEmptyChartData(pointName, unitElectric);
  }

  const sortedPoints = normalizePowerPoints(arrayPulseDataHourlyDataDate, compensationData);

  if (!sortedPoints.length) {
    return createEmptyChartData(pointName, unitElectric);
  }

  const seriesData: ODPowerPoint[] = [];
  const lostDataTimestamps: number[] = [];

  let lastTimestamp = sortedPoints[0][0];
  seriesData.push([lastTimestamp, sortedPoints[0][1]]);

  // Legacy checkLostData logic: mark gaps between hourly records as lost.
  for (let index = 1; index < sortedPoints.length; index++) {
    const [timestamp, value] = sortedPoints[index];

    while (timestamp > lastTimestamp + OD_POWER_HOUR_MS) {
      lastTimestamp += OD_POWER_HOUR_MS;
      lostDataTimestamps.push(lastTimestamp);
      seriesData.push([lastTimestamp, 0]);
    }

    seriesData.push([timestamp, value]);
    lastTimestamp = timestamp;
  }

  const currentHour = now.getMinutes() > timingHourly ? now.getHours() : now.getHours() - 1;
  const nowCutoffMs = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    currentHour,
    0,
    0,
  ).getTime();

  // Legacy: continue checking loss until the cutoff hour.
  while (nowCutoffMs > lastTimestamp + OD_POWER_HOUR_MS) {
    lastTimestamp += OD_POWER_HOUR_MS;
    lostDataTimestamps.push(lastTimestamp);
    seriesData.push([lastTimestamp, 0]);
  }

  // Legacy: append empty points through cutoff hour.
  for (
    let fillTimestamp = lastTimestamp + OD_POWER_HOUR_MS;
    fillTimestamp <= nowCutoffMs;
    fillTimestamp += OD_POWER_HOUR_MS
  ) {
    seriesData.push([fillTimestamp, 0]);
    lastTimestamp = fillTimestamp;
  }

  const nowHourMs = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    now.getHours(),
    0,
    0,
  ).getTime();

  // Legacy: keep extending to the current hour for consistent viewport.
  for (
    let fillTimestamp = lastTimestamp + OD_POWER_HOUR_MS;
    fillTimestamp <= nowHourMs;
    fillTimestamp += OD_POWER_HOUR_MS
  ) {
    seriesData.push([fillTimestamp, 0]);
  }

  return {
    seriesData,
    lostDataTimestamps,
    pointName,
    unit: unitElectric,
  };
}

/**
 * Build default chart options used before power data is ready.
 * @returns Minimal Highcharts options for the loading/empty state.
 */
export const getDefaultPowerChartOptions = (): Highcharts.Options => ({
  credits: { enabled: false },
  chart: { height: OD_POWER_CHART_HEIGHT },
  title: { text: "" },
  series: [],
  rangeSelector: { enabled: false },
});
