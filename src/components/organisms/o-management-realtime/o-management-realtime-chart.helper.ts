import Highcharts from "highcharts";

import {
  DEFAULT_MANUAL_SCALE,
  OPPOSITE_ARR,
  TIMING_HOURLY,
  VIEW_DAYS_MONTHS,
  VIEW_MONTH_YEARS,
  VIEW_TIME_DAYS,
  Y_AXIS_OFFSET_AI,
  Y_AXIS_OFFSET_PI,
} from "./o-management-realtime.constant";

import { computeDate, computeDay, computeDay2, computeMonth, computeMonth2 } from "@/lib/helpers";
import {
  MGRealTimeDisplay,
  MGRealTimePeriod,
  MGRealTimeScaleMode,
  MGRealTimeTickMode,
  MGRealTimeZoom,
  type AiSeriesConfigResult,
  type MGChartBuildInput,
  type MGRealTimeAiSeriesResult,
  type MGRealTimeChartOutput,
  type MGRealTimeFillEmpty,
  type MGRealTimeLinePoint,
  type MGRealTimeOHLCPoint,
  type MGRealTimePeriodType,
  type MGRealTimePiSeriesResult,
  type MGRealTimeRange,
  type MGRealTimeZoomOption,
  type MGRealtimeAnalogDailyRecord,
  type MGRealtimeAnalogHourlyRecord,
  type MGRealtimeAnalogMonthlyRecord,
  type MGRealtimeAnalogPointProperty,
  type MGRealtimeGraphInfoResponse,
  type MGRealtimePulseDailyRecord,
  type MGRealtimePulseHourlyRecord,
  type MGRealtimePulseMonthlyRecord,
  type MGRealtimePulsePointProperty,
  type PiSeriesConfigResult,
  type YAxisConfigResult,
} from "@/types";

const BOOST_THRESHOLD_SERIES = 2000;
const MAX_LOST_FLAGS_PER_SERIES = 24;
const MAX_LOST_FLAGS_PER_CHART = 80;
const MAX_TIMELINE_POINTS = 20000;
const MAX_TIMELINE_POINTS_BY_PERIOD: Record<MGRealTimePeriodType, number> = {
  [MGRealTimePeriod.TIME]: 4000,
  [MGRealTimePeriod.DAY]: 5000,
  [MGRealTimePeriod.MONTH]: 600,
};

const toFiniteNumber = (value: unknown, fallback: number): number => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const toTypeValue = (value?: string): string => (value ?? "").toString().trim().toLowerCase();
const DATE_TIME_LOCAL_PATTERN =
  /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:[ T](\d{1,2})(?::(\d{1,2}))?(?::(\d{1,2}))?)?/;

const buildEmptyAiPoint = (timestamp: number): MGRealTimeOHLCPoint => [timestamp, 0, 0, 0, 0];
const buildEmptyAiAveragePoint = (timestamp: number): MGRealTimeLinePoint => [timestamp, 0];
const buildEmptyPiPoint = (timestamp: number): MGRealTimeLinePoint => [timestamp, 0];

const sampleLostTimestamps = (
  timestamps: number[],
  limit: number = MAX_LOST_FLAGS_PER_SERIES,
): number[] => {
  if (limit <= 0) return [];
  if (timestamps.length <= limit) return timestamps;
  if (limit <= 1) return [timestamps[0]];

  const sampled: number[] = [];
  const step = (timestamps.length - 1) / (limit - 1);
  for (let i = 0; i < limit; i += 1) {
    sampled.push(timestamps[Math.round(i * step)]);
  }

  return sampled;
};

const isAiPoint = (
  point: MGChartBuildInput["pointProperties"][number],
  labels: MGChartBuildInput["labels"],
): boolean => {
  const pointTypeAi = toTypeValue(point.pointTypeAi);
  const pointTypePi = toTypeValue(point.pointTypePi);
  const pointClassAi = toTypeValue(labels.pointClassAi);
  const pointClassPi = toTypeValue(labels.pointClassPi);

  if (pointTypeAi === "1" || pointTypeAi === pointClassAi) return true;
  if (pointTypePi === "1" || pointTypePi === pointClassPi) return false;
  return true;
};

const isPiPoint = (
  point: MGChartBuildInput["pointProperties"][number],
  labels: MGChartBuildInput["labels"],
): boolean => {
  const pointTypeAi = toTypeValue(point.pointTypeAi);
  const pointTypePi = toTypeValue(point.pointTypePi);
  const pointClassAi = toTypeValue(labels.pointClassAi);
  const pointClassPi = toTypeValue(labels.pointClassPi);

  if (pointTypePi === "1" || pointTypePi === pointClassPi) return true;
  if (pointTypeAi === "1" || pointTypeAi === pointClassAi) return false;
  return false;
};

/**
 * Parse API date string to local timestamp (minute precision).
 */
const parseDateToLocalMinuteTimestamp = (dateValue: string): number => {
  const match = DATE_TIME_LOCAL_PATTERN.exec(dateValue);
  if (match) {
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const hour = Number(match[4] ?? 0);
    const minute = Number(match[5] ?? 0);

    if (
      Number.isFinite(year) &&
      Number.isFinite(month) &&
      Number.isFinite(day) &&
      Number.isFinite(hour) &&
      Number.isFinite(minute)
    ) {
      return new Date(year, month - 1, day, hour, minute, 0, 0).getTime();
    }
  }

  const parsedDate = new Date(dateValue);
  return new Date(
    parsedDate.getFullYear(),
    parsedDate.getMonth(),
    parsedDate.getDate(),
    parsedDate.getHours(),
    parsedDate.getMinutes(),
    0,
    0,
  ).getTime();
};

/**
 * Convert date string to local timestamp with optional cache lookup.
 */
export const splitDate = (dateValue: string, cache?: Map<string, number>): number => {
  if (cache) {
    const cachedValue = cache.get(dateValue);
    if (cachedValue !== undefined) return cachedValue;
  }

  const timestamp = parseDateToLocalMinuteTimestamp(dateValue);
  if (cache) cache.set(dateValue, timestamp);
  return timestamp;
};

/**
 * Map realtime period to backend time type value.
 */
export const getTimeTypeByPeriod = (period: MGRealTimePeriodType) => {
  if (period === MGRealTimePeriod.TIME) return MGRealTimeDisplay.TIME;
  if (period === MGRealTimePeriod.DAY) return MGRealTimeDisplay.DAY;
  return MGRealTimeDisplay.MONTH;
};

/**
 * Return zoom presets for a given period.
 */
export const getZoomOptions = (
  period: MGRealTimePeriodType,
  labels: {
    twelveHours: string;
    oneDay: string;
    oneWeek: string;
    oneMonth: string;
    threeMonths: string;
    halfYear: string;
    oneYear: string;
    threeYears: string;
  },
): MGRealTimeZoomOption[] => {
  if (period === MGRealTimePeriod.TIME) {
    return [
      { key: "0", label: labels.twelveHours, type: MGRealTimeZoom.MINUTE, count: 720 },
      { key: "1", label: labels.oneDay, type: MGRealTimeZoom.DAY, count: 1 },
      { key: "2", label: labels.oneWeek, type: MGRealTimeZoom.WEEK, count: 1 },
    ];
  }

  if (period === MGRealTimePeriod.DAY) {
    return [
      { key: "0", label: labels.oneWeek, type: MGRealTimeZoom.WEEK, count: 1 },
      { key: "1", label: labels.oneMonth, type: MGRealTimeZoom.MONTH, count: 1 },
      { key: "2", label: labels.threeMonths, type: MGRealTimeZoom.MONTH, count: 3 },
    ];
  }

  return [
    { key: "0", label: labels.halfYear, type: MGRealTimeZoom.MONTH, count: 6 },
    { key: "1", label: labels.oneYear, type: MGRealTimeZoom.YEAR, count: 1 },
    { key: "2", label: labels.threeYears, type: MGRealTimeZoom.YEAR, count: 3 },
  ];
};

/**
 * Calculate Y-axis offsets based on visibility and grouping mode.
 */
export const adjustYOffset = (
  yAxisArray: string[],
  yAxisView: boolean[],
  unitFlag: boolean,
  offset: number,
): number[] => {
  const leftUnits: string[] = [];
  const rightUnits: string[] = [];
  const unitIndexes = new Map<string, number[]>();
  const unitVisible = new Map<string, boolean>();
  const skipGroup = new Set<string>();

  for (let index = 0; index < yAxisArray.length; index += 1) {
    const unit = String(yAxisArray[index] ?? "");
    const currentVisible = Boolean(yAxisView[index]);

    if (!unitIndexes.has(unit)) unitIndexes.set(unit, []);
    unitIndexes.get(unit)?.push(index);

    if (!unitFlag || !skipGroup.has(unit)) {
      if (index % 2 === 0) leftUnits.push(unit);
      else rightUnits.push(unit);

      unitVisible.set(unit, currentVisible);
      if (unitFlag) skipGroup.add(unit);
    } else if (currentVisible) {
      unitVisible.set(unit, true);
    }
  }

  const offsets = new Array(yAxisArray.length).fill(0);

  let leftOffset = 0;
  for (const unit of leftUnits) {
    const visible = Boolean(unitVisible.get(unit));
    if (visible) leftOffset += offset;

    for (const axisIndex of unitIndexes.get(unit) ?? []) {
      if (axisIndex % 2 !== 0) continue;
      offsets[axisIndex] = visible ? leftOffset : 0;
    }
  }

  let rightOffset = 0;
  for (const unit of rightUnits) {
    const visible = Boolean(unitVisible.get(unit));
    if (visible) rightOffset += offset;

    for (const axisIndex of unitIndexes.get(unit) ?? []) {
      if (axisIndex % 2 === 0) continue;
      offsets[axisIndex] = visible ? rightOffset : 0;
    }
  }

  return offsets;
};

const getTimeRangeByPeriod = (
  period: MGRealTimePeriodType,
  response: MGRealtimeGraphInfoResponse,
): MGRealTimeRange => {
  const now = new Date();
  const timingHourly = toFiniteNumber(response.timingHourly, TIMING_HOURLY);
  const viewTypeTimeDays = Math.abs(toFiniteNumber(response.viewTypeTimeDays, VIEW_TIME_DAYS));
  const viewTypeDaysMonths = Math.abs(
    toFiniteNumber(response.viewTypeDaysMonths, VIEW_DAYS_MONTHS),
  );
  const viewTypeMonthYears = Math.abs(
    toFiniteNumber(response.viewTypeMonthYears, VIEW_MONTH_YEARS),
  );

  if (period === MGRealTimePeriod.TIME) {
    const baseHour = now.getMinutes() > timingHourly ? now.getHours() : now.getHours() - 1;

    const oldestDate = computeDay2(
      now.getFullYear(),
      now.getMonth() + 1,
      now.getDate(),
      baseHour,
      viewTypeTimeDays * -1,
    );

    const newestHour = now.getMinutes() > 30 ? now.getHours() + 1 : now.getHours();
    const newestDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), newestHour, 0, 0);

    const limitDate =
      now.getMinutes() > timingHourly
        ? computeDate(
            newestDate.getFullYear(),
            newestDate.getMonth() + 1,
            newestDate.getDate(),
            newestDate.getHours(),
            -1,
          )
        : computeDate(
            newestDate.getFullYear(),
            newestDate.getMonth() + 1,
            newestDate.getDate(),
            newestDate.getHours(),
            -2,
          );

    const defaultBaseDate = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      baseHour,
      0,
      0,
    );

    return {
      oldestDate,
      newestDate,
      limitDate,
      defaultBaseDate,
      step: "hour",
      stepMs: 3600000,
    };
  }

  if (period === MGRealTimePeriod.DAY) {
    const oldestDateRaw = computeDay2(
      now.getFullYear(),
      now.getMonth() + 1,
      now.getDate(),
      0,
      viewTypeDaysMonths * -1,
    );

    const oldestDate = new Date(
      oldestDateRaw.getFullYear(),
      oldestDateRaw.getMonth(),
      oldestDateRaw.getDate(),
      0,
      0,
      0,
    );

    const newestDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);

    return {
      oldestDate,
      newestDate,
      defaultBaseDate: newestDate,
      step: "day",
      stepMs: 86400000,
    };
  }

  const oldestDateRaw = computeMonth2(
    now.getFullYear(),
    now.getMonth() + 1,
    now.getDate(),
    viewTypeMonthYears * -1,
  );

  const oldestDate = new Date(oldestDateRaw.getFullYear(), oldestDateRaw.getMonth(), 1, 0, 0, 0);
  const newestDate = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0);

  return {
    oldestDate,
    newestDate,
    defaultBaseDate: newestDate,
    step: "month",
    stepMs: 0,
  };
};

const getNextTimestamp = (timestamp: number, period: MGRealTimePeriodType): number => {
  const current = new Date(timestamp);

  if (period === MGRealTimePeriod.TIME) {
    return computeDate(
      current.getFullYear(),
      current.getMonth() + 1,
      current.getDate(),
      current.getHours(),
      1,
    ).getTime();
  }

  if (period === MGRealTimePeriod.DAY) {
    return computeDay(
      current.getFullYear(),
      current.getMonth() + 1,
      current.getDate(),
      1,
    ).getTime();
  }

  return computeMonth(current.getFullYear(), current.getMonth() + 1, 1, 0, 1).getTime();
};

const createTimeline = (range: MGRealTimeRange, period: MGRealTimePeriodType): number[] => {
  const timeline: number[] = [];
  const maxTimestamp = range.newestDate.getTime();
  const pointLimit = Math.min(MAX_TIMELINE_POINTS, MAX_TIMELINE_POINTS_BY_PERIOD[period]);
  let cursor = range.oldestDate.getTime();
  let count = 0;

  while (cursor <= maxTimestamp && count < pointLimit) {
    timeline.push(cursor);
    const nextCursor = getNextTimestamp(cursor, period);
    if (nextCursor <= cursor) break;
    cursor = nextCursor;
    count += 1;
  }

  return timeline;
};

const selectAnalogData = (
  response: MGRealtimeGraphInfoResponse,
  period: MGRealTimePeriodType,
): (
  | MGRealtimeAnalogHourlyRecord
  | MGRealtimeAnalogDailyRecord
  | MGRealtimeAnalogMonthlyRecord
)[][] => {
  if (period === MGRealTimePeriod.TIME) return response.analogDataHourly;
  if (period === MGRealTimePeriod.DAY) return response.analogDataDaily;
  return response.analogDataMonthly;
};

const selectPulseData = (
  response: MGRealtimeGraphInfoResponse,
  period: MGRealTimePeriodType,
): (
  | MGRealtimePulseHourlyRecord
  | MGRealtimePulseDailyRecord
  | MGRealtimePulseMonthlyRecord
)[][] => {
  if (period === MGRealTimePeriod.TIME) return response.pulseDataHourly;
  if (period === MGRealTimePeriod.DAY) return response.pulseDataDaily;
  return response.pulseDataMonthly;
};

const createRecordsByPointId = <T extends { pointId: number }>(
  recordsByPoint: T[][],
): Map<number, T[]> => {
  const recordsByPointId = new Map<number, T[]>();

  for (const records of recordsByPoint) {
    if (!Array.isArray(records) || records.length === 0) continue;
    const pointId = Number(records[0]?.pointId);
    if (!Number.isFinite(pointId)) continue;
    recordsByPointId.set(pointId, records);
  }

  return recordsByPointId;
};

const getAnalogValueByPeriod = (
  record:
    | MGRealtimeAnalogHourlyRecord
    | MGRealtimeAnalogDailyRecord
    | MGRealtimeAnalogMonthlyRecord,
  period: MGRealTimePeriodType,
): { average: number; max: number; min: number } => {
  if (period === MGRealTimePeriod.TIME) {
    const value = record as MGRealtimeAnalogHourlyRecord;
    return {
      average: value.analogHourlyAverage ?? 0,
      max: value.analogHourlyMax ?? 0,
      min: value.analogHourlyMin ?? 0,
    };
  }

  if (period === MGRealTimePeriod.DAY) {
    const value = record as MGRealtimeAnalogDailyRecord;
    return {
      average: value.analogDailyAverage ?? 0,
      max: value.analogDailyMax ?? 0,
      min: value.analogDailyMin ?? 0,
    };
  }

  const value = record as MGRealtimeAnalogMonthlyRecord;
  return {
    average: value.analogMonthlyAverage ?? 0,
    max: value.analogMonthlyMax ?? 0,
    min: value.analogMonthlyMin ?? 0,
  };
};

const getPulseValueByPeriod = (
  record: MGRealtimePulseHourlyRecord | MGRealtimePulseDailyRecord | MGRealtimePulseMonthlyRecord,
  period: MGRealTimePeriodType,
): number => {
  if (period === MGRealTimePeriod.TIME)
    return (record as MGRealtimePulseHourlyRecord).pulseValueHour ?? 0;
  if (period === MGRealTimePeriod.DAY)
    return (record as MGRealtimePulseDailyRecord).pulseValueDay ?? 0;
  return (record as MGRealtimePulseMonthlyRecord).pulseValueMonth ?? 0;
};

const createFilledMap = <T extends { dataDate: string }>(
  records: T[],
  range: MGRealTimeRange,
  timestampCache?: Map<string, number>,
): {
  recordsByTimestamp: Map<number, T>;
  firstTimestamp: number | null;
  lastTimestamp: number | null;
} => {
  const recordsByTimestamp = new Map<number, T>();

  let firstTimestamp: number | null = null;
  let lastTimestamp: number | null = null;

  const rangeMin = range.oldestDate.getTime();
  const rangeMax = range.newestDate.getTime();

  for (const record of records) {
    const timestamp = splitDate(record.dataDate, timestampCache);
    if (timestamp < rangeMin || timestamp > rangeMax) continue;

    recordsByTimestamp.set(timestamp, record);

    if (firstTimestamp === null || timestamp < firstTimestamp) firstTimestamp = timestamp;
    if (lastTimestamp === null || timestamp > lastTimestamp) lastTimestamp = timestamp;
  }

  return { recordsByTimestamp, firstTimestamp, lastTimestamp };
};

const shouldMarkAsLost = (
  timestamp: number,
  period: MGRealTimePeriodType,
  range: MGRealTimeRange,
  firstTimestamp: number | null,
  lastTimestamp: number | null,
): boolean => {
  const newestTimestamp = range.newestDate.getTime();
  const limitTimestamp = range.limitDate?.getTime();

  if (firstTimestamp === null || lastTimestamp === null) {
    if (period === MGRealTimePeriod.TIME) {
      return timestamp < (limitTimestamp ?? newestTimestamp);
    }
    return timestamp < newestTimestamp;
  }

  if (timestamp < firstTimestamp) return true;
  if (timestamp > lastTimestamp) {
    if (period === MGRealTimePeriod.TIME) {
      return timestamp < (limitTimestamp ?? newestTimestamp);
    }
    return timestamp < newestTimestamp;
  }

  return true;
};

const createAiData = (
  records: (
    | MGRealtimeAnalogHourlyRecord
    | MGRealtimeAnalogDailyRecord
    | MGRealtimeAnalogMonthlyRecord
  )[],
  timeline: number[],
  period: MGRealTimePeriodType,
  range: MGRealTimeRange,
  timestampCache?: Map<string, number>,
): MGRealTimeAiSeriesResult => {
  const candlestick: MGRealTimeOHLCPoint[] = [];
  const average: MGRealTimeLinePoint[] = [];
  const lostTimestamps: number[] = [];

  const { recordsByTimestamp, firstTimestamp, lastTimestamp } = createFilledMap(
    records,
    range,
    timestampCache,
  );

  for (const timestamp of timeline) {
    const record = recordsByTimestamp.get(timestamp);

    if (record) {
      const value = getAnalogValueByPeriod(record, period);
      candlestick.push([timestamp, value.max, value.max, value.min, value.min]);
      average.push([timestamp, value.average]);
      continue;
    }

    if (shouldMarkAsLost(timestamp, period, range, firstTimestamp, lastTimestamp)) {
      lostTimestamps.push(timestamp);
    }

    candlestick.push(buildEmptyAiPoint(timestamp));
    average.push(buildEmptyAiAveragePoint(timestamp));
  }

  return { candlestick, average, lostTimestamps };
};

const createPiData = (
  records: (
    | MGRealtimePulseHourlyRecord
    | MGRealtimePulseDailyRecord
    | MGRealtimePulseMonthlyRecord
  )[],
  timeline: number[],
  period: MGRealTimePeriodType,
  range: MGRealTimeRange,
  timestampCache?: Map<string, number>,
): MGRealTimePiSeriesResult => {
  const column: MGRealTimeLinePoint[] = [];
  const lostTimestamps: number[] = [];

  const { recordsByTimestamp, firstTimestamp, lastTimestamp } = createFilledMap(
    records,
    range,
    timestampCache,
  );

  for (const timestamp of timeline) {
    const record = recordsByTimestamp.get(timestamp);

    if (record) {
      column.push([timestamp, getPulseValueByPeriod(record, period)]);
      continue;
    }

    if (shouldMarkAsLost(timestamp, period, range, firstTimestamp, lastTimestamp)) {
      lostTimestamps.push(timestamp);
    }

    column.push(buildEmptyPiPoint(timestamp));
  }

  return { column, lostTimestamps };
};

const createAiYAxis = (
  pointProperties: MGRealtimeAnalogPointProperty[],
  colors: string[],
  yGroup: boolean,
  zeroFlag: boolean,
  manualScale: number,
): YAxisConfigResult => {
  const yAxisOptions: Highcharts.YAxisOptions[] = [];
  const units: string[] = [];
  const yAxisIndexMap: number[] = [];

  const unitToAxisIndex = new Map<string, number>();
  let leftOffsetCount = 0;
  let rightOffsetCount = 0;

  for (let index = 0; index < pointProperties.length; index += 1) {
    const pointProperty = pointProperties[index];
    const unit = pointProperty.unitName ?? "";
    const color = colors[index] ?? "#000000";

    const shouldReuseAxis = yGroup && unitToAxisIndex.has(unit);
    if (shouldReuseAxis) {
      const axisIndex = unitToAxisIndex.get(unit) ?? 0;
      yAxisOptions[index] = yAxisOptions[axisIndex];
      yAxisIndexMap[index] = axisIndex;
      units[index] = unit;
      continue;
    }

    const isOpposite = OPPOSITE_ARR[index] ?? index % 2 !== 0;

    let offsetOrder = 0;
    if (isOpposite) {
      rightOffsetCount += 1;
      offsetOrder = rightOffsetCount;
    } else {
      leftOffsetCount += 1;
      offsetOrder = leftOffsetCount;
    }

    const axis: Highcharts.YAxisOptions = {
      id: `ai-${index}`,
      title: {
        rotation: 0,
        text: `(${unit})`,
        align: "low",
        offset: -15,
        margin: 0,
        style: {
          color,
        },
      },
      labels: {
        formatter(): string {
          const numericValue = Number(this.value);
          if (!Number.isFinite(numericValue)) return "0";
          return String(Object.is(numericValue, -0) ? 0 : numericValue);
        },
        reserveSpace: true,
        style: { color },
      },
      ...(zeroFlag ? { min: manualScale } : { softMin: 0 }),
      offset: offsetOrder * Y_AXIS_OFFSET_AI,
      opposite: isOpposite,
      showEmpty: true,
      showLastLabel: true,
      showFirstLabel: false,
      startOnTick: true,
      endOnTick: true,
    };

    yAxisOptions[index] = axis;
    yAxisIndexMap[index] = index;
    units[index] = unit;
    if (yGroup) unitToAxisIndex.set(unit, index);
  }

  return { yAxisOptions, units, yAxisIndexMap };
};

const createPiYAxis = (
  pointProperties: MGRealtimePulsePointProperty[],
  colors: string[],
): YAxisConfigResult => {
  const yAxisOptions: Highcharts.YAxisOptions[] = [];
  const units: string[] = [];
  const yAxisIndexMap: number[] = [];

  const unitToAxisIndex = new Map<string, number>();
  let leftOffsetCount = 0;
  let rightOffsetCount = 0;

  for (let index = 0; index < pointProperties.length; index += 1) {
    const pointProperty = pointProperties[index];
    const unit = pointProperty.unitName ?? "";
    const color = colors[index] ?? "#000000";

    const shouldReuseAxis = unitToAxisIndex.has(unit);
    if (shouldReuseAxis) {
      const axisIndex = unitToAxisIndex.get(unit) ?? 0;
      yAxisOptions[index] = yAxisOptions[axisIndex];
      yAxisIndexMap[index] = axisIndex;
      units[index] = unit;
      continue;
    }

    const isOpposite = OPPOSITE_ARR[index] ?? index % 2 !== 0;

    let offsetOrder = 0;
    if (isOpposite) {
      rightOffsetCount += 1;
      offsetOrder = rightOffsetCount;
    } else {
      leftOffsetCount += 1;
      offsetOrder = leftOffsetCount;
    }

    const axis: Highcharts.YAxisOptions = {
      id: `pi-${index}`,
      gridLineWidth: 1,
      title: {
        rotation: 0,
        text: `(${unit})`,
        align: "low",
        offset: -15,
        margin: 0,
        style: {
          color,
        },
      },
      labels: {
        formatter(): string {
          const numericValue = Number(this.value);
          if (!Number.isFinite(numericValue)) return "0";
          return String(Object.is(numericValue, -0) ? 0 : numericValue);
        },
        reserveSpace: true,
        style: { color },
      },
      min: 0,
      softMin: 0,
      offset: offsetOrder * Y_AXIS_OFFSET_PI,
      opposite: isOpposite,
      showEmpty: true,
      showLastLabel: true,
      showFirstLabel: false,
      startOnTick: true,
      endOnTick: true,
    };

    yAxisOptions[index] = axis;
    yAxisIndexMap[index] = index;
    units[index] = unit;
    unitToAxisIndex.set(unit, index);
  }

  return { yAxisOptions, units, yAxisIndexMap };
};

const createAiSeriesConfig = (
  input: MGChartBuildInput,
  response: MGRealtimeGraphInfoResponse,
  range: MGRealTimeRange,
  timeline: number[],
  timestampCache?: Map<string, number>,
): AiSeriesConfigResult => {
  const aiPoints = input.pointProperties
    .map((pointProperty, pointIndex) => ({ pointProperty, pointIndex }))
    .filter(({ pointProperty }) => isAiPoint(pointProperty, input.labels));

  const analogDataByPeriod = selectAnalogData(response, input.period);
  const analogData = Array.isArray(analogDataByPeriod) ? analogDataByPeriod : [];

  const analogByPointId = createRecordsByPointId(analogData);
  const analogPointPropertyById = new Map<number, MGRealtimeAnalogPointProperty>(
    input.analogPointProperties.map((property) => [Number(property.pointId), property]),
  );

  const aiAnalogPointProperties = aiPoints.map(({ pointProperty }) => {
    return (
      analogPointPropertyById.get(Number(pointProperty.pointId)) ?? {
        pointId: pointProperty.pointId,
        unitName: "",
      }
    );
  });

  const aiColors = aiPoints.map(({ pointIndex }) => input.graphColors[pointIndex] ?? "#000000");
  const aiAverageColors = aiPoints.map(
    ({ pointIndex }) =>
      input.averageColors[pointIndex] ?? input.graphColors[pointIndex] ?? "#000000",
  );

  const yGroup = input.tickMode === MGRealTimeTickMode.UNIT;
  const zeroFlag = input.scaleMode === MGRealTimeScaleMode.MANUAL;

  const yAxisResult = createAiYAxis(
    aiAnalogPointProperties,
    aiColors,
    yGroup,
    zeroFlag,
    input.manualScale,
  );

  const series: Highcharts.SeriesOptionsType[] = [];
  const maxLostFlagsPerSeries = Math.max(
    4,
    Math.min(
      MAX_LOST_FLAGS_PER_SERIES,
      Math.floor(MAX_LOST_FLAGS_PER_CHART / Math.max(aiPoints.length, 1)),
    ),
  );

  for (let index = 0; index < aiPoints.length; index += 1) {
    const { pointProperty } = aiPoints[index];
    const pointId = Number(pointProperty.pointId);

    const recordsByPointId = analogByPointId.get(pointId);
    const recordsByIndex = Array.isArray(analogData[index]) ? analogData[index] : [];
    const records = recordsByPointId ?? recordsByIndex;

    const aiData = createAiData(records, timeline, input.period, range, timestampCache);

    const yAxisNo = yAxisResult.yAxisIndexMap[index] ?? index;
    const color = aiColors[index] ?? "#000000";
    const averageColor = aiAverageColors[index] ?? color;
    const averageSeriesId = `ave${index}`;

    series.push({
      type: "candlestick",
      id: `candle${index}`,
      name: pointProperty.pointName,
      color,
      upColor: color,
      lineColor: averageColor,
      upLineColor: color,
      yAxis: yAxisNo,
      data: aiData.candlestick,
      showInNavigator: false,
    } as Highcharts.SeriesCandlestickOptions);

    series.push({
      type: "line",
      id: averageSeriesId,
      name: `${pointProperty.pointName}${input.labels.average}`,
      color: averageColor,
      yAxis: yAxisNo,
      data: aiData.average,
      showInNavigator: index === 0,
      boostThreshold: BOOST_THRESHOLD_SERIES,
      marker: {
        lineColor: averageColor,
      },
    } as Highcharts.SeriesLineOptions);

    if (aiData.lostTimestamps.length > 0) {
      const sampledLostTimestamps = sampleLostTimestamps(
        aiData.lostTimestamps,
        maxLostFlagsPerSeries,
      );
      series.push({
        type: "flags",
        id: `lostAi${index}`,
        name: input.labels.lostData,
        color,
        showInLegend: false,
        showInNavigator: false,
        data: sampledLostTimestamps.map((timestamp) => ({
          x: timestamp,
          title: input.labels.lostData,
          color,
        })),
        onSeries: averageSeriesId,
        shape: "squarepin",
        enableMouseTracking: false,
      } as Highcharts.SeriesFlagsOptions);
    }
  }

  return { series, yAxisResult };
};

const createPiSeriesConfig = (
  input: MGChartBuildInput,
  response: MGRealtimeGraphInfoResponse,
  range: MGRealTimeRange,
  timeline: number[],
  timestampCache?: Map<string, number>,
): PiSeriesConfigResult => {
  const piPoints = input.pointProperties
    .map((pointProperty, pointIndex) => ({ pointProperty, pointIndex }))
    .filter(({ pointProperty }) => isPiPoint(pointProperty, input.labels));

  const pulseDataByPeriod = selectPulseData(response, input.period);
  const pulseData = Array.isArray(pulseDataByPeriod) ? pulseDataByPeriod : [];

  const pulseByPointId = createRecordsByPointId(pulseData);
  const pulsePointPropertyById = new Map<number, MGRealtimePulsePointProperty>(
    input.pulsePointProperties.map((property) => [Number(property.pointId), property]),
  );

  const piPulsePointProperties = piPoints.map(({ pointProperty }) => {
    return (
      pulsePointPropertyById.get(Number(pointProperty.pointId)) ?? {
        pointId: pointProperty.pointId,
        unitName: "",
      }
    );
  });

  const piColors = piPoints.map(({ pointIndex }) => input.graphColors[pointIndex] ?? "#000000");
  const yAxisResult = createPiYAxis(piPulsePointProperties, piColors);

  const series: Highcharts.SeriesOptionsType[] = [];
  const maxLostFlagsPerSeries = Math.max(
    4,
    Math.min(
      MAX_LOST_FLAGS_PER_SERIES,
      Math.floor(MAX_LOST_FLAGS_PER_CHART / Math.max(piPoints.length, 1)),
    ),
  );

  for (let index = 0; index < piPoints.length; index += 1) {
    const { pointProperty } = piPoints[index];
    const pointId = Number(pointProperty.pointId);

    const recordsByPointId = pulseByPointId.get(pointId);
    const recordsByIndex = Array.isArray(pulseData[index]) ? pulseData[index] : [];
    const records = recordsByPointId ?? recordsByIndex;

    const piData = createPiData(records, timeline, input.period, range, timestampCache);

    const yAxisNo = yAxisResult.yAxisIndexMap[index] ?? index;
    const color = piColors[index] ?? "#000000";
    const unit = piPulsePointProperties[index]?.unitName ?? "";

    series.push({
      type: "column",
      id: `pi${index}`,
      name: pointProperty.pointName,
      color,
      yAxis: yAxisNo,
      stack: unit,
      data: piData.column,
      showInNavigator: index === 0,
      boostThreshold: BOOST_THRESHOLD_SERIES,
    } as Highcharts.SeriesColumnOptions);

    if (piData.lostTimestamps.length > 0) {
      const sampledLostTimestamps = sampleLostTimestamps(
        piData.lostTimestamps,
        maxLostFlagsPerSeries,
      );
      series.push({
        type: "flags",
        id: `lostPi${index}`,
        name: input.labels.lostData,
        color,
        showInLegend: false,
        showInNavigator: false,
        data: sampledLostTimestamps.map((timestamp) => ({
          x: timestamp,
          title: input.labels.lostData,
          color,
        })),
        shape: "squarepin",
        enableMouseTracking: false,
      } as Highcharts.SeriesFlagsOptions);
    }
  }

  return { series, yAxisResult };
};

/**
 * Build full chart configuration output from normalized API payload.
 */
export const buildChartConfig = (
  input: MGChartBuildInput,
  response: MGRealtimeGraphInfoResponse,
): MGRealTimeChartOutput => {
  const hasAi = input.pointProperties.some((pointProperty) =>
    isAiPoint(pointProperty, input.labels),
  );
  const hasPi = input.pointProperties.some((pointProperty) =>
    isPiPoint(pointProperty, input.labels),
  );

  const manualScale = toFiniteNumber(
    response.manualScale ?? input.manualScale,
    DEFAULT_MANUAL_SCALE,
  );

  const range = getTimeRangeByPeriod(input.period, response);
  const timeline = createTimeline(range, input.period);
  const timestampCache = new Map<string, number>();

  const aiResult = hasAi
    ? createAiSeriesConfig({ ...input, manualScale }, response, range, timeline, timestampCache)
    : null;

  const piResult = hasPi
    ? createPiSeriesConfig(input, response, range, timeline, timestampCache)
    : null;

  return {
    ai: {
      series: aiResult?.series ?? [],
      yAxis: aiResult?.yAxisResult.yAxisOptions ?? [],
      units: aiResult?.yAxisResult.units ?? [],
    },
    pi: {
      series: piResult?.series ?? [],
      yAxis: piResult?.yAxisResult.yAxisOptions ?? [],
      units: piResult?.yAxisResult.units ?? [],
    },
    range: {
      min: input.scaleMode === MGRealTimeScaleMode.MANUAL ? manualScale : undefined,
    },
    xRange: {
      min: range.oldestDate.getTime(),
      max: range.newestDate.getTime(),
    },
    hasAi,
    hasPi,
  };
};

const extractSeriesIndex = (seriesId: string, fallback: string): string => {
  const match = seriesId.match(/(\d+)$/);
  return match?.[1] ?? fallback;
};

const stripAverageName = (seriesName: string): string => {
  return seriesName
    .replace(/\s*\(average\)\s*$/i, "")
    .replace(/\s*\([^)]*\)\s*$/, "")
    .replace(/\s*（[^）]*）\s*$/, "");
};

const toFiniteOrNull = (value: unknown): number | null => {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : null;
};

const formatMetricValue = (value: number | null): string => {
  if (value === null) return "-";
  const normalized = Object.is(value, -0) ? 0 : value;
  return Highcharts.numberFormat(normalized, 2);
};

const formatMetricWithUnit = (value: number | null, unit: string): string => {
  if (value === null) return "-";
  return `${formatMetricValue(value)}${unit}`;
};

/**
 * Build AI tooltip formatter that renders point and average rows separately.
 */
export const buildAiTooltipFormatter = (
  units: MGRealTimeChartOutput["ai"]["units"],
): Highcharts.TooltipFormatterCallbackFunction => {
  return function aiTooltipFormatter() {
    if (!this.points || this.points.length === 0) return false;

    const dateLabel = Highcharts.dateFormat("%Y-%m-%d %H:%M", this.x as number);

    const rowsByIndex = new Map<
      string,
      {
        pointLabel: string;
        averageLabel: string;
        pointColor: string;
        averageColor: string;
        avg: number | null;
        high: number | null;
        low: number | null;
        yAxisIndex: number;
      }
    >();

    for (const tooltipPoint of this.points) {
      if (tooltipPoint.series.type === "flags") continue;

      const series = tooltipPoint.series;
      const seriesId = String(series.options.id ?? series.name);
      const normalizedLabel = stripAverageName(series.name);
      const keyFromId = extractSeriesIndex(seriesId, normalizedLabel);
      const key = `${keyFromId}:${normalizedLabel}:${Number(series.options.yAxis ?? 0)}`;

      if (!rowsByIndex.has(key)) {
        rowsByIndex.set(key, {
          pointLabel: normalizedLabel,
          averageLabel: `${normalizedLabel}(平均)`,
          pointColor: String(series.color ?? "#000000"),
          averageColor: String(series.color ?? "#000000"),
          avg: null,
          high: null,
          low: null,
          yAxisIndex: Number(series.options.yAxis ?? 0),
        });
      }

      const row = rowsByIndex.get(key);
      if (!row) continue;

      const seriesColor = String(series.color ?? "#000000");
      row.yAxisIndex = Number(series.options.yAxis ?? row.yAxisIndex);

      if (seriesId.startsWith("candle")) {
        row.pointLabel = stripAverageName(series.name);
        row.pointColor = seriesColor;
        row.high = toFiniteOrNull((tooltipPoint as unknown as { high?: number }).high);
        row.low = toFiniteOrNull((tooltipPoint as unknown as { low?: number }).low);
      } else {
        row.averageLabel = series.name;
        row.averageColor = seriesColor;
        row.avg = toFiniteOrNull(tooltipPoint.y);
      }
    }

    if (rowsByIndex.size === 0) return false;

    const rowsHtml = Array.from(rowsByIndex.values())
      .map((row) => {
        const unit = units[row.yAxisIndex] ?? "";
        const avgValue = formatMetricWithUnit(row.avg, unit);
        const lowValue = formatMetricWithUnit(row.low, unit);
        const highValue = formatMetricWithUnit(row.high, unit);
        const rangeValue =
          row.low === null && row.high === null ? "-" : `${lowValue} - ${highValue}`;

        const pointRow =
          row.low !== null || row.high !== null
            ? `<tr>
          <td style="padding:3px 8px 3px 0;white-space:nowrap;color:#0f172a">
            <span style="display:inline-block;width:8px;height:8px;border-radius:9999px;background:${row.pointColor};margin-right:6px;vertical-align:middle"></span>
            <span style="font-weight:500">${row.pointLabel}</span>
          </td>
          <td style="padding:3px 0 3px 10px;text-align:right;white-space:nowrap;color:#334155;font-weight:500">${rangeValue}</td>
        </tr>`
            : "";

        const averageRow =
          row.avg !== null
            ? `<tr>
          <td style="padding:3px 8px 3px 0;white-space:nowrap;color:#0f172a">
            <span style="position:relative;display:inline-block;width:10px;height:8px;margin-right:6px;vertical-align:middle">
              <span style="position:absolute;left:0;right:0;top:50%;height:2px;background:${row.averageColor};transform:translateY(-50%)"></span>
              <span style="position:absolute;left:50%;top:50%;width:6px;height:6px;border-radius:9999px;background:${row.averageColor};transform:translate(-50%,-50%)"></span>
            </span>
            <span style="font-weight:500">${row.averageLabel}</span>
          </td>
          <td style="padding:3px 0 3px 10px;text-align:right;white-space:nowrap;color:#334155;font-weight:500">${avgValue}</td>
        </tr>`
            : "";

        return `${pointRow}${averageRow}`;
      })
      .join("");

    return `<div style="min-width:230px;background:#fff;border:1px solid #d1d5db;border-radius:8px;box-shadow:0 6px 16px rgba(15,23,42,0.14);padding:8px 10px;font-size:11px;line-height:1.35">
      <div style="margin-bottom:6px;padding-bottom:6px;border-bottom:1px solid #e2e8f0;font-weight:700;color:#0f172a">${dateLabel}</div>
      <table style="border-collapse:collapse;width:100%">${rowsHtml}</table>
    </div>`;
  };
};

/**
 * Build PI tooltip formatter.
 */
export const buildPiTooltipFormatter = (
  units: MGRealTimeChartOutput["pi"]["units"],
): Highcharts.TooltipFormatterCallbackFunction => {
  return function piTooltipFormatter() {
    if (!this.points || this.points.length === 0) return false;

    const dateLabel = Highcharts.dateFormat("%Y-%m-%d %H:%M", this.x as number);

    const rowsHtml = this.points
      .filter((tooltipPoint) => tooltipPoint.series.type !== "flags")
      .map((tooltipPoint) => {
        const series = tooltipPoint.series;
        const yAxisIndex = Number(series.options.yAxis ?? 0);
        const unit = units[yAxisIndex] ?? "";
        const color = String(series.color ?? "#000000");
        const value = Number(tooltipPoint.y ?? 0);

        return `<tr>
          <td style="padding:3px 8px 3px 0;white-space:nowrap;color:#0f172a">
            <span style="display:inline-block;width:8px;height:8px;border-radius:9999px;background:${color};margin-right:6px;vertical-align:middle"></span>
            <span style="font-weight:600">${series.name}</span>
          </td>
          <td style="padding:3px 6px;text-align:right;white-space:nowrap;color:#334155"><b style="color:#0f172a">${Highcharts.numberFormat(value, 2)}</b>${unit}</td>
        </tr>`;
      })
      .join("");

    if (!rowsHtml) return false;

    return `<div style="min-width:240px;background:#fff;border:1px solid #e2e8f0;border-radius:10px;box-shadow:0 12px 24px rgba(15,23,42,0.16);padding:8px 10px;font-size:11px;line-height:1.35">
      <div style="margin-bottom:6px;padding-bottom:6px;border-bottom:1px solid #e2e8f0;font-weight:700;color:#0f172a">${dateLabel}</div>
      <table style="border-collapse:collapse;width:100%">${rowsHtml}</table>
    </div>`;
  };
};

/**
 * Fill missing timestamps between two boundaries and mark as lost data when needed.
 */
export const fillEmptyRange = (
  fromTimestamp: number,
  toTimestamp: number,
  period: MGRealTimePeriodType,
  limitTimestamp?: number,
): MGRealTimeFillEmpty => {
  const emptyPoints: { ts: number; isLost: boolean }[] = [];

  let cursor = getNextTimestamp(fromTimestamp, period);
  let count = 0;

  while (cursor < toTimestamp && count < MAX_TIMELINE_POINTS) {
    const isLost = limitTimestamp !== undefined ? cursor < limitTimestamp : true;
    emptyPoints.push({ ts: cursor, isLost });

    const nextCursor = getNextTimestamp(cursor, period);
    if (nextCursor <= cursor) break;
    cursor = nextCursor;
    count += 1;
  }

  return { emptyPoints };
};
