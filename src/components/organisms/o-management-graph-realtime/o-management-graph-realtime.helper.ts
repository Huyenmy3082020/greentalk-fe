import {
  DEFAULT_AVERAGE_COLORS,
  DEFAULT_GRAPH_COLORS,
  OPPOSITE_ARR,
  Y_AXIS_OFFSET_ADD_AI,
  Y_AXIS_OFFSET_ADD_PI,
} from "./o-management-graph-realtime.constants";

import type Highcharts from "highcharts/highstock";

import {
  computeDate,
  computeDay2,
  computeMonth,
  computeMonth2,
  computeYear,
  formatDateTime,
  formatDateString,
  toTimestamp,
} from "@/lib/helpers/date-helper";
import {
  type MGAnalogRecord,
  type MGAnalogPointProperty,
  type MGPointProperty,
  type MGPulsePointProperty,
  type MGPulseRecord,
  MGRealTimeDisplay,
  type MGPeriodType,
  type MGRealTimeZoomOption,
  MGPeriod,
  MGRealTimeZoom,
  type MGChartBuildOutput,
  type MGChartBuildInput,
  type MGRealTimeRange,
  type MGRealtimeGraphInfoQueryParams,
  type MGRealtimeGraphInfoResponse,
  type ManagementRealtimeNormalizedData,
  MGRealTimeRangeStep,
} from "@/types";

// Ensure legacy "look back" values are negative (past range).
const ensureNegative = (value: number, fallback: number) => {
  const normalized = Number.isFinite(value) ? value : fallback;
  return normalized > 0 ? normalized * -1 : normalized;
};

// Determine Ai vs Pi using legacy flags or fallback to Ai.
const isAiPoint = (point: MGPointProperty, labels: MGChartBuildInput["labels"]) => {
  const aiValue = (point.pointTypeAi ?? "").toString().toLowerCase();
  const piValue = (point.pointTypePi ?? "").toString().toLowerCase();
  const labelAi = labels.pointClassAi.toLowerCase();
  const labelPi = labels.pointClassPi.toLowerCase();

  if (aiValue === "1" || aiValue === labelAi) return true;
  if (piValue === "1" || piValue === labelPi) return false;

  return true;
};

// Determine Pi vs Ai using legacy flags or fallback to Ai.
const isPiPoint = (point: MGPointProperty, labels: MGChartBuildInput["labels"]) => {
  const aiValue = (point.pointTypeAi ?? "").toString().toLowerCase();
  const piValue = (point.pointTypePi ?? "").toString().toLowerCase();
  const labelAi = labels.pointClassAi.toLowerCase();
  const labelPi = labels.pointClassPi.toLowerCase();

  if (piValue === "1" || piValue === labelPi) return true;
  if (aiValue === "1" || aiValue === labelAi) return false;

  return false;
};

// Build time range based on period (time/day/month) and legacy view configs.
const getTimeRange = ({
  period,
  now,
  timingHourly,
  viewTypeTimeDays,
  viewTypeDaysMonths,
  viewTypeMonthYears,
}: {
  period: MGPeriodType;
  now: Date;
  timingHourly: number;
  viewTypeTimeDays: number;
  viewTypeDaysMonths: number;
  viewTypeMonthYears: number;
}): MGRealTimeRange => {
  if (period === MGPeriod.TIME) {
    const baseHour = now.getMinutes() > 30 ? now.getHours() : now.getHours() - 1;
    const timeDays = ensureNegative(viewTypeTimeDays, -7);
    const oldestDate = computeDay2(
      now.getFullYear(),
      now.getMonth() + 1,
      now.getDate(),
      baseHour,
      timeDays,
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
      now.getMinutes() > timingHourly ? now.getHours() : now.getHours() - 1,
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

  if (period === MGPeriod.DAY) {
    const baseHour = now.getMinutes() > 0 ? now.getHours() : now.getHours() - 1;
    const days = ensureNegative(viewTypeDaysMonths, -100);
    const oldestDateRaw = computeDay2(
      now.getFullYear(),
      now.getMonth() + 1,
      now.getDate(),
      baseHour,
      days,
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
    const defaultBaseDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);
    return {
      oldestDate,
      newestDate,
      defaultBaseDate,
      step: "day",
      stepMs: 86400000,
    };
  }

  const months = ensureNegative(viewTypeMonthYears, -36);
  const oldestDateRaw = computeMonth2(now.getFullYear(), now.getMonth() + 1, now.getDate(), months);
  const oldestDate = new Date(oldestDateRaw.getFullYear(), oldestDateRaw.getMonth(), 1, 0, 0, 0);
  const newestDate = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0);
  const defaultBaseDate = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0);

  return {
    oldestDate,
    newestDate,
    defaultBaseDate,
    step: "month",
    stepMs: 0,
  };
};

// Build evenly spaced timestamps for the selected range.
const buildTimeAxis = (range: MGRealTimeRange) => {
  const timestamps: number[] = [];
  let cursor = new Date(range.oldestDate);
  const newestTime = range.newestDate.getTime();

  while (cursor.getTime() <= newestTime) {
    timestamps.push(cursor.getTime());
    if (range.step === MGRealTimeRangeStep.MONTH) {
      cursor = computeMonth(
        cursor.getFullYear(),
        cursor.getMonth() + 1,
        cursor.getDate(),
        cursor.getHours(),
        1,
      );
    } else {
      cursor = new Date(cursor.getTime() + range.stepMs);
    }
  }

  return timestamps;
};

// Build Ai series (candlestick + average line) and missing data flags.
const buildAiPointSeries = (
  records: MGAnalogRecord[],
  range: MGRealTimeRange,
  thresholdTime: number,
) => {
  const map = new Map<number, MGAnalogRecord>();
  records.forEach((record) => {
    map.set(toTimestamp(record.dataDate), record);
  });

  const oldestTime = range.oldestDate.getTime();
  const newestTime = range.newestDate.getTime();
  const recordTimes = Array.from(map.keys()).filter((ts) => ts >= oldestTime && ts <= newestTime);
  recordTimes.sort((a, b) => a - b);

  const fallbackTime = range.defaultBaseDate.getTime();
  const firstDataTime = recordTimes[0] ?? fallbackTime;
  const lastDataTime = recordTimes[recordTimes.length - 1] ?? fallbackTime;

  const candlestickData: [number, number, number, number, number][] = [];
  const averageData: [number, number][] = [];
  const lostTimestamps: number[] = [];

  const timestamps = buildTimeAxis(range);

  timestamps.forEach((timestamp) => {
    const record = map.get(timestamp);
    if (record) {
      candlestickData.push([timestamp, record.max, record.max, record.min, record.min]);
      averageData.push([timestamp, record.average]);
      return;
    }

    const isLost =
      timestamp < firstDataTime || (timestamp > lastDataTime ? timestamp < thresholdTime : true);

    if (isLost) {
      lostTimestamps.push(timestamp);
    }

    candlestickData.push([timestamp, 0, 0, 0, 0]);
    averageData.push([timestamp, 0]);
  });

  return {
    candlestickData,
    averageData,
    lostTimestamps,
  };
};

// Build Pi series (column) and missing data flags.
const buildPiPointSeries = (
  records: MGPulseRecord[],
  range: MGRealTimeRange,
  thresholdTime: number,
) => {
  const map = new Map<number, MGPulseRecord>();
  records.forEach((record) => {
    map.set(toTimestamp(record.dataDate), record);
  });

  const oldestTime = range.oldestDate.getTime();
  const newestTime = range.newestDate.getTime();
  const recordTimes = Array.from(map.keys()).filter((ts) => ts >= oldestTime && ts <= newestTime);
  recordTimes.sort((a, b) => a - b);

  const fallbackTime = range.defaultBaseDate.getTime();
  const firstDataTime = recordTimes[0] ?? fallbackTime;
  const lastDataTime = recordTimes[recordTimes.length - 1] ?? fallbackTime;

  const seriesData: [number, number][] = [];
  const lostTimestamps: number[] = [];

  const timestamps = buildTimeAxis(range);

  timestamps.forEach((timestamp) => {
    const record = map.get(timestamp);
    if (record) {
      seriesData.push([timestamp, record.value]);
      return;
    }

    const isLost =
      timestamp < firstDataTime || (timestamp > lastDataTime ? timestamp < thresholdTime : true);

    if (isLost) {
      lostTimestamps.push(timestamp);
    }

    seriesData.push([timestamp, 0]);
  });

  return {
    seriesData,
    lostTimestamps,
  };
};

// Extract x-axis range from series data (ignores flags).
const mapSeriesRange = (series: Highcharts.SeriesOptionsType[]) => {
  let min = Number.POSITIVE_INFINITY;
  let max = Number.NEGATIVE_INFINITY;

  series.forEach((item) => {
    if (item.type === "flags") return;
    const rawData = "data" in item ? item.data : undefined;
    if (!Array.isArray(rawData)) return;
    rawData.forEach((point) => {
      if (Array.isArray(point)) {
        const timestamp = point[0];
        if (typeof timestamp === "number") {
          min = Math.min(min, timestamp);
          max = Math.max(max, timestamp);
        }
      } else if (typeof point === "object" && point !== null) {
        const timestamp = (point as Highcharts.PointOptionsObject).x;
        if (typeof timestamp === "number") {
          min = Math.min(min, timestamp);
          max = Math.max(max, timestamp);
        }
      }
    });
  });

  return {
    min: Number.isFinite(min) ? min : undefined,
    max: Number.isFinite(max) ? max : undefined,
  };
};

// Recompute y-axis offsets when legend toggles visibility.
export const adjustYOffset = (
  yAxisArray: string[],
  yAxisView: boolean[],
  unitFlag: boolean,
  offset: number,
) => {
  let leftIndex = 0;
  let rightIndex = 0;
  const leftGroup: string[] = [];
  const rightGroup: string[] = [];
  const view: Record<string, boolean> = {};
  const skipGroup: Record<string, boolean> = {};

  for (let i = 0; i < yAxisArray.length; i++) {
    if (!skipGroup[String(yAxisArray[i])]) {
      if (i % 2 === 0) {
        leftGroup[leftIndex] = yAxisArray[i];
        view[String(yAxisArray[i])] = yAxisView[i];
        leftIndex++;
      } else {
        rightGroup[rightIndex] = yAxisArray[i];
        view[String(yAxisArray[i])] = yAxisView[i];
        rightIndex++;
      }
      if (unitFlag) {
        skipGroup[String(yAxisArray[i])] = true;
      }
    } else if (yAxisView[i]) {
      view[String(yAxisArray[i])] = yAxisView[i];
    }
  }

  const yAxisOffsetRedraw: number[] = [];
  for (let i = 0; i < yAxisArray.length; i++) {
    yAxisOffsetRedraw.push(offset);
  }

  leftIndex = 0;
  rightIndex = 0;
  let offsetLeft = 0;
  let offsetRight = 0;

  for (let i = 0; i < yAxisOffsetRedraw.length; i++) {
    if (i % 2 === 0) {
      if (!unitFlag) {
        if (yAxisArray[i] === leftGroup[leftIndex]) {
          if (yAxisView[i]) {
            offsetLeft += offset;
            yAxisOffsetRedraw[i] = offsetLeft;
          } else {
            yAxisOffsetRedraw[i] = 0;
          }
        }
      } else {
        let upperFlag = true;
        for (let j = 0; j < yAxisOffsetRedraw.length; j++) {
          if (yAxisArray[j] === leftGroup[leftIndex]) {
            if (view[leftGroup[leftIndex]]) {
              if (upperFlag) {
                offsetLeft += offset;
                upperFlag = false;
              }
              yAxisOffsetRedraw[j] = offsetLeft;
            } else {
              yAxisOffsetRedraw[j] = 0;
            }
          }
        }
      }
      leftIndex++;
    } else {
      if (!unitFlag) {
        if (yAxisArray[i] === rightGroup[rightIndex]) {
          if (yAxisView[i]) {
            offsetRight += offset;
            yAxisOffsetRedraw[i] = offsetRight;
          } else {
            yAxisOffsetRedraw[i] = 0;
          }
        }
      } else {
        let upperFlag = true;
        for (let j = 0; j < yAxisOffsetRedraw.length; j++) {
          if (yAxisArray[j] === rightGroup[rightIndex]) {
            if (view[rightGroup[rightIndex]]) {
              if (upperFlag) {
                offsetRight += offset;
                upperFlag = false;
              }
              yAxisOffsetRedraw[j] = offsetRight;
            } else {
              yAxisOffsetRedraw[j] = 0;
            }
          }
        }
      }
      rightIndex++;
    }
  }

  return yAxisOffsetRedraw;
};

// Zoom presets per period (legacy behavior).
export const getZoomOptions = (
  period: MGPeriodType,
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
  if (period === MGPeriod.TIME) {
    return [
      { key: "0", label: labels.twelveHours, type: MGRealTimeZoom.MINUTE, count: 720 },
      { key: "1", label: labels.oneDay, type: MGRealTimeZoom.DAY, count: 1 },
      { key: "2", label: labels.oneWeek, type: MGRealTimeZoom.WEEK, count: 1 },
    ];
  }

  if (period === MGPeriod.DAY) {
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

// Core conversion: raw data -> Highcharts series + axes + ranges.
export const buildManagementGraphCharts = ({
  period,
  pointProperties,
  analogPointProperties,
  pulsePointProperties,
  analogData,
  pulseData,
  graphColors,
  averageColors,
  timingHourly,
  viewTypeTimeDays,
  viewTypeDaysMonths,
  viewTypeMonthYears,
  yGroup,
  zeroFlag,
  manualScale,
  labels,
  now = new Date(),
}: MGChartBuildInput): MGChartBuildOutput => {
  // Compute time window and axis step.
  const range = getTimeRange({
    period,
    now,
    timingHourly,
    viewTypeTimeDays,
    viewTypeDaysMonths,
    viewTypeMonthYears,
  });

  // In hourly mode, missing data threshold depends on timingHourly.
  const thresholdTime =
    range.step === "hour" && range.limitDate
      ? range.limitDate.getTime()
      : range.newestDate.getTime();

  const resolvedGraphColors = graphColors.length > 0 ? graphColors : DEFAULT_GRAPH_COLORS;
  const resolvedAverageColors = averageColors.length > 0 ? averageColors : DEFAULT_AVERAGE_COLORS;

  // Build unit lookup tables by point.
  const analogUnitMap = new Map<number, string>();
  analogPointProperties.forEach((item) => {
    analogUnitMap.set(item.pointId, item.unitName);
  });

  const pulseUnitMap = new Map<number, string>();
  pulsePointProperties.forEach((item) => {
    pulseUnitMap.set(item.pointId, item.unitName);
  });

  // Group raw records by point for fast series building.
  const analogDataByPoint = new Map<number, MGAnalogRecord[]>();
  analogData.forEach((record) => {
    const list = analogDataByPoint.get(record.pointId) ?? [];
    list.push(record);
    analogDataByPoint.set(record.pointId, list);
  });

  const pulseDataByPoint = new Map<number, MGPulseRecord[]>();
  pulseData.forEach((record) => {
    const list = pulseDataByPoint.get(record.pointId) ?? [];
    list.push(record);
    pulseDataByPoint.set(record.pointId, list);
  });

  const aiSeries: Highcharts.SeriesOptionsType[] = [];
  const aiFlags: Highcharts.SeriesOptionsType[] = [];
  const piSeries: Highcharts.SeriesOptionsType[] = [];
  const piFlags: Highcharts.SeriesOptionsType[] = [];
  const aiYAxis: Highcharts.YAxisOptions[] = [];
  const piYAxis: Highcharts.YAxisOptions[] = [];
  const aiUnits: string[] = [];
  const piUnits: string[] = [];

  let aiLeftIncrementNo = 0;
  let aiRightIncrementNo = 0;
  let aiGraphIndex = 0;
  let piLeftIncrementNo = 0;
  let piRightIncrementNo = 0;
  let piGraphIndex = 0;
  const aiUnitList: string[] = [];
  const piUnitList: string[] = [];

  // Preserve point order to align colors and summary cards.
  pointProperties.forEach((point, overallIndex) => {
    if (isAiPoint(point, labels)) {
      const index = aiGraphIndex;
      const unit = analogUnitMap.get(point.pointId) ?? "";
      aiUnits.push(unit);

      const offsetNo = index % 2 === 0 ? ++aiLeftIncrementNo : ++aiRightIncrementNo;
      const graphColor = resolvedGraphColors[overallIndex % resolvedGraphColors.length];
      const avgColor = resolvedAverageColors[overallIndex % resolvedAverageColors.length];

      const axisConfig: Highcharts.YAxisOptions = {
        id: point.pointName,
        title: {
          rotation: 0,
          text: unit ? `(${unit})` : "",
          align: "low",
          offset: -15,
          margin: 0,
        },
        labels: {
          formatter: function () {
            return `${this.value}`;
          },
          style: {
            color: graphColor,
          },
        },
        offset: offsetNo * Y_AXIS_OFFSET_ADD_AI,
        opposite: OPPOSITE_ARR[index] ?? false,
        showLastLabel: true,
        showFirstLabel: false,
      };

      if (zeroFlag) {
        axisConfig.min = Number.isFinite(manualScale) ? manualScale : 0;
      }

      aiYAxis.push(axisConfig);
      aiUnitList[aiYAxis.length - 1] = unit;

      let yAxisNo = aiYAxis.length - 1;
      // When grouping by unit, reuse axis between points with same unit.
      if (yGroup) {
        for (let i = 0; i < aiUnitList.length; i++) {
          if (aiUnitList[i] === unit) {
            yAxisNo = i;
            if (i !== index) {
              aiYAxis[index].opposite = aiYAxis[yAxisNo].opposite;
              if (index % 2 === 0) {
                aiLeftIncrementNo--;
              } else {
                aiRightIncrementNo--;
              }
            }
            break;
          }
        }
        aiYAxis[index] = aiYAxis[yAxisNo];
      }

      const data = buildAiPointSeries(
        analogDataByPoint.get(point.pointId) ?? [],
        range,
        thresholdTime,
      );

      aiSeries.push({
        type: "candlestick",
        name: point.pointName,
        color: graphColor,
        yAxis: yAxisNo,
        data: data.candlestickData,
      });

      aiSeries.push({
        type: "line",
        id: `ave-${point.pointId}`,
        name: `${point.pointName}${labels.average}`,
        color: avgColor,
        yAxis: yAxisNo,
        data: data.averageData,
        dashStyle: "ShortDash",
      });

      // Flags mark missing data segments (legacy behavior).
      data.lostTimestamps.forEach((timestamp) => {
        aiFlags.push({
          type: "flags",
          name: labels.lostData,
          color: graphColor,
          showInLegend: false,
          data: [
            {
              x: timestamp,
              title: labels.lostData,
              color: graphColor,
            },
          ],
          onSeries: `ave-${point.pointId}`,
          shape: "squarepin",
          enableMouseTracking: false,
        });
      });

      aiGraphIndex++;
    } else if (isPiPoint(point, labels)) {
      const index = piGraphIndex;
      const unit = pulseUnitMap.get(point.pointId) ?? "";
      piUnits.push(unit);

      const offsetNo = index % 2 === 0 ? ++piLeftIncrementNo : ++piRightIncrementNo;
      const graphColor = resolvedGraphColors[overallIndex % resolvedGraphColors.length];

      const axisConfig: Highcharts.YAxisOptions = {
        gridLineWidth: 1,
        title: {
          rotation: 0,
          text: unit ? `(${unit})` : "",
          align: "low",
          offset: -15,
          margin: 0,
        },
        labels: {
          formatter: function () {
            return `${this.value}`;
          },
          style: {
            color: graphColor,
          },
        },
        min: 0,
        offset: offsetNo * Y_AXIS_OFFSET_ADD_PI,
        opposite: OPPOSITE_ARR[index] ?? false,
        showLastLabel: true,
        showFirstLabel: false,
      };

      piYAxis.push(axisConfig);
      piUnitList[piYAxis.length - 1] = unit;

      let yAxisNo = 0;
      for (let i = 0; i < piUnitList.length; i++) {
        if (piUnitList[i] === unit) {
          yAxisNo = i;
          if (i !== index) {
            piYAxis[index].opposite = piYAxis[yAxisNo].opposite;
            if (index % 2 === 0) {
              piLeftIncrementNo--;
            } else {
              piRightIncrementNo--;
            }
          }
          break;
        }
      }
      piYAxis[index] = piYAxis[yAxisNo];

      const data = buildPiPointSeries(
        pulseDataByPoint.get(point.pointId) ?? [],
        range,
        thresholdTime,
      );

      piSeries.push({
        type: "column",
        name: point.pointName,
        color: graphColor,
        yAxis: yAxisNo,
        stack: unit,
        data: data.seriesData,
      });

      // Flags mark missing data segments (legacy behavior).
      data.lostTimestamps.forEach((timestamp) => {
        piFlags.push({
          type: "flags",
          name: labels.lostData,
          color: graphColor,
          showInLegend: false,
          data: [
            {
              x: timestamp,
              title: labels.lostData,
              color: graphColor,
            },
          ],
          shape: "squarepin",
          enableMouseTracking: false,
        });
      });

      piGraphIndex++;
    }
  });

  aiSeries.push(...aiFlags);
  piSeries.push(...piFlags);

  const aiRange = mapSeriesRange(aiSeries);
  const piRange = mapSeriesRange(piSeries);
  const minCandidates = [aiRange.min, piRange.min].filter(
    (value): value is number => typeof value === "number",
  );
  const maxCandidates = [aiRange.max, piRange.max].filter(
    (value): value is number => typeof value === "number",
  );

  return {
    ai: {
      series: aiSeries,
      yAxis: aiYAxis,
      units: aiUnits,
    },
    pi: {
      series: piSeries,
      yAxis: piYAxis,
      units: piUnits,
    },
    range: {
      min: minCandidates.length > 0 ? Math.min(...minCandidates) : undefined,
      max: maxCandidates.length > 0 ? Math.max(...maxCandidates) : undefined,
    },
    hasAi: aiSeries.length > 0,
    hasPi: piSeries.length > 0,
  };
};

// Calculate zoom start time based on selected preset.
export const getZoomStart = (maxTime: number, option: MGRealTimeZoomOption) => {
  const endDate = new Date(maxTime);
  switch (option.type) {
    case "minute":
      return maxTime - option.count * 60 * 1000;
    case "day":
      return maxTime - option.count * 86400000;
    case "week":
      return maxTime - option.count * 7 * 86400000;
    case "month": {
      const next = computeMonth(
        endDate.getFullYear(),
        endDate.getMonth() + 1,
        endDate.getDate(),
        endDate.getHours(),
        option.count * -1,
      );
      return next.getTime();
    }
    case "year": {
      const next = computeYear(
        endDate.getFullYear(),
        endDate.getMonth() + 1,
        endDate.getDate(),
        option.count * -1,
      );
      return next.getTime();
    }
    default:
      return maxTime;
  }
};

export const mapPeriodToRealtimeTimeType = (period: MGPeriodType) => {
  if (period === MGPeriod.TIME) return MGRealTimeDisplay.TIME;
  if (period === MGPeriod.DAY) return MGRealTimeDisplay.DAY;
  return MGRealTimeDisplay.MONTH;
};

export const buildManagementGraphRealtimeQueryParams = ({
  period,
  pointIds,
  groupId,
  timingHourly,
  viewTypeTimeDays,
  viewTypeDaysMonths,
  viewTypeMonthYears,
  now = new Date(),
}: {
  period: MGPeriodType;
  pointIds: number[];
  groupId?: string;
  timingHourly: number;
  viewTypeTimeDays: number;
  viewTypeDaysMonths: number;
  viewTypeMonthYears: number;
  now?: Date;
}): MGRealtimeGraphInfoQueryParams => {
  const range = getTimeRange({
    period,
    now,
    timingHourly,
    viewTypeTimeDays,
    viewTypeDaysMonths,
    viewTypeMonthYears,
  });

  return {
    pointIds,
    dateFrom: formatDateTime(range.oldestDate, "API_WITH_TIME"),
    dateTo: formatDateTime(range.newestDate, "API_WITH_TIME"),
    timeType: mapPeriodToRealtimeTimeType(period),
    groupId,
  };
};

export const normalizeManagementGraphRealtimeResponse = ({
  payload,
  period,
  fallbackPointProperties,
  fallbackAnalogPointProperties,
  fallbackPulsePointProperties,
}: {
  payload?: MGRealtimeGraphInfoResponse;
  period: MGPeriodType;
  fallbackPointProperties: MGPointProperty[];
  fallbackAnalogPointProperties: MGAnalogPointProperty[];
  fallbackPulsePointProperties: MGPulsePointProperty[];
}): ManagementRealtimeNormalizedData => {
  const pointProperties =
    payload?.pointProperties?.map((point) => ({
      pointId: Number(point.pointId),
      pointName: point.pointName ?? "",
      pointTypeAi: String(point.pointTypeAi ?? ""),
      pointTypePi: String(point.pointTypePi ?? ""),
    })) ?? [];

  const analogPointProperties =
    payload?.analogPointProperty?.map((point) => ({
      pointId: Number(point.pointId),
      unitName: point.unitName ?? "",
    })) ?? [];

  const pulsePointProperties =
    payload?.pulsePointProperty?.map((point) => ({
      pointId: Number(point.pointId),
      unitName: point.unitName ?? "",
    })) ?? [];

  const analogData = normalizeRealtimeAnalogRecords(payload, period);
  const pulseData = normalizeRealtimePulseRecords(payload, period);

  return {
    pointProperties: pointProperties.length > 0 ? pointProperties : fallbackPointProperties,
    analogPointProperties:
      analogPointProperties.length > 0 ? analogPointProperties : fallbackAnalogPointProperties,
    pulsePointProperties:
      pulsePointProperties.length > 0 ? pulsePointProperties : fallbackPulsePointProperties,
    analogData,
    pulseData,
  };
};

const normalizeRealtimeAnalogRecords = (
  payload: MGRealtimeGraphInfoResponse | undefined,
  period: MGPeriodType,
): MGAnalogRecord[] => {
  if (!payload) return [];

  if (period === MGPeriod.TIME) {
    return flattenRecords(payload.analogDataHourly).map((record) => ({
      pointId: Number(record.pointId),
      dataDate: toIsoDateString(record.dataDate),
      average: Number(record.analogHourlyAverage ?? 0),
      max: Number(record.analogHourlyMax ?? 0),
      min: Number(record.analogHourlyMin ?? 0),
    }));
  }

  if (period === MGPeriod.DAY) {
    return flattenRecords(payload.analogDataDaily).map((record) => ({
      pointId: Number(record.pointId),
      dataDate: toIsoDateString(record.dataDate),
      average: Number(record.analogDailyAverage ?? 0),
      max: Number(record.analogDailyMax ?? 0),
      min: Number(record.analogDailyMin ?? 0),
    }));
  }

  return flattenRecords(payload.analogDataMonthly).map((record) => ({
    pointId: Number(record.pointId),
    dataDate: toIsoDateString(record.dataDate),
    average: Number(record.analogMonthlyAverage ?? 0),
    max: Number(record.analogMonthlyMax ?? 0),
    min: Number(record.analogMonthlyMin ?? 0),
  }));
};

const normalizeRealtimePulseRecords = (
  payload: MGRealtimeGraphInfoResponse | undefined,
  period: MGPeriodType,
): MGPulseRecord[] => {
  if (!payload) return [];

  if (period === MGPeriod.TIME) {
    return flattenRecords(payload.pulseDataHourly).map((record) => ({
      pointId: Number(record.pointId),
      dataDate: toIsoDateString(record.dataDate),
      value: Number(record.pulseValueHour ?? 0),
    }));
  }

  if (period === MGPeriod.DAY) {
    return flattenRecords(payload.pulseDataDaily).map((record) => ({
      pointId: Number(record.pointId),
      dataDate: toIsoDateString(record.dataDate),
      value: Number(record.pulseValueDay ?? 0),
    }));
  }

  return flattenRecords(payload.pulseDataMonthly).map((record) => ({
    pointId: Number(record.pointId),
    dataDate: toIsoDateString(record.dataDate),
    value: Number(record.pulseValueMonth ?? 0),
  }));
};

const flattenRecords = <T>(records?: T[][]) => {
  return records?.flatMap((row) => row ?? []) ?? [];
};

const toIsoDateString = (rawDate: string) => {
  const parsed = new Date(rawDate);
  if (!Number.isNaN(parsed.getTime())) return parsed.toISOString();
  return new Date().toISOString();
};

// Mock data generator until realtime API is available.
export const createMockManagementGraphData = ({
  period,
  pointProperties,
  timingHourly,
  viewTypeTimeDays,
  viewTypeDaysMonths,
  viewTypeMonthYears,
  labels,
  now = new Date(),
}: Pick<
  MGChartBuildInput,
  | "period"
  | "pointProperties"
  | "timingHourly"
  | "viewTypeTimeDays"
  | "viewTypeDaysMonths"
  | "viewTypeMonthYears"
  | "labels"
> & {
  now?: Date;
}) => {
  const range = getTimeRange({
    period,
    now,
    timingHourly,
    viewTypeTimeDays,
    viewTypeDaysMonths,
    viewTypeMonthYears,
  });
  const timestamps = buildTimeAxis(range);

  const analogData: MGAnalogRecord[] = [];
  const pulseData: MGPulseRecord[] = [];

  pointProperties.forEach((point, pointIndex) => {
    const isAi = isAiPoint(point, labels);
    const baseValue = 40 + pointIndex * 12;

    timestamps.forEach((timestamp, index) => {
      if ((index + pointIndex) % 12 === 0) return;

      const dateStr = formatDateString(new Date(timestamp));

      if (isAi) {
        const wave = Math.sin(index / 5) * 10;
        const avg = Math.round((baseValue + wave) * 10) / 10;
        const max = Math.round((avg + 6 + Math.random() * 3) * 10) / 10;
        const min = Math.round((avg - 6 - Math.random() * 3) * 10) / 10;
        analogData.push({
          pointId: point.pointId,
          dataDate: dateStr,
          average: avg,
          max,
          min,
        });
      } else {
        const value =
          Math.round((baseValue + Math.cos(index / 4) * 8 + Math.random() * 4) * 10) / 10;
        pulseData.push({
          pointId: point.pointId,
          dataDate: dateStr,
          value,
        });
      }
    });
  });

  return {
    analogData,
    pulseData,
  };
};

export const getXAxisLabelFormats = (
  period: MGPeriodType,
): Highcharts.AxisDateTimeLabelFormatsOptions => {
  if (period === MGPeriod.TIME) {
    return {
      second: "%H:%M",
      minute: "%H:%M",
      hour: "%H",
      day: "%H",
      week: "%H",
      month: "%H",
      year: "%H",
    };
  }

  if (period === MGPeriod.DAY) {
    return {
      second: "%d",
      minute: "%d",
      hour: "%d",
      day: "%d",
      week: "%d",
      month: "%d",
      year: "%d",
    };
  }

  return {
    second: "%m",
    minute: "%m",
    hour: "%m",
    day: "%m",
    week: "%m",
    month: "%m",
    year: "%m",
  };
};

export const getTooltipDateFormat = (period: MGPeriodType): string => {
  if (period === MGPeriod.TIME) return "%Y-%m-%d %H:%M";
  if (period === MGPeriod.DAY) return "%Y-%m-%d";
  return "%Y-%m";
};
