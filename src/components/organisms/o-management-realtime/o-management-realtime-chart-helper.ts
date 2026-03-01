import Highcharts from "highcharts";

import {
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
  MGRealTimePeriod,
  MGRealTimeDisplay,
  MGRealTimeScaleMode,
  MGRealTimeTickMode,
  type AiSeriesConfigResult,
  type MGRealtimeAnalogPointProperty,
  type MGChartBuildInput,
  type MGRealTimeChartOutput,
  type MGRealTimePeriodType,
  type MGRealtimeAnalogDailyRecord,
  type MGRealtimeAnalogHourlyRecord,
  type MGRealtimeAnalogMonthlyRecord,
  type MGRealTimeFillEmpty,
  type MGRealtimeGraphInfoResponse,
  type MGRealtimePulseDailyRecord,
  type MGRealtimePulseHourlyRecord,
  type MGRealtimePulseMonthlyRecord,
  type MGRealTimeRange,
  type MGRealTimeScaleModeType,
  type MGRealTimeTickModeType,
  type PiSeriesConfigResult,
  type YAxisConfigResult,
  type MGRealtimePulsePointProperty,
  type MGRealTimeOHLCPoint,
  type MGRealTimeLinePoint,
  type MGRealTimeAiSeriesResult,
  type MGRealTimePiSeriesResult,
} from "@/types";

const BOOST_THRESHOLD_SERIES = 2000;
const MAX_LOST_FLAGS_PER_SERIES = 120;

function sampleLostFlags(timestamps: number[]): number[] {
  if (timestamps.length <= MAX_LOST_FLAGS_PER_SERIES) return timestamps;
  if (MAX_LOST_FLAGS_PER_SERIES <= 1) return [timestamps[0]];

  const sampled: number[] = [];
  const step = (timestamps.length - 1) / (MAX_LOST_FLAGS_PER_SERIES - 1);
  for (let i = 0; i < MAX_LOST_FLAGS_PER_SERIES; i += 1) {
    const index = Math.round(i * step);
    sampled.push(timestamps[index]);
  }
  return sampled;
}
const isAiPoint = (
  point: MGChartBuildInput["pointProperties"][number],
  labels: MGChartBuildInput["labels"],
) => {
  const aiValue = (point.pointTypeAi ?? "").toString().toLowerCase();
  const piValue = (point.pointTypePi ?? "").toString().toLowerCase();
  const labelAi = labels.pointClassAi.toLowerCase();
  const labelPi = labels.pointClassPi.toLowerCase();

  if (aiValue === "1" || aiValue === labelAi) return true;
  if (piValue === "1" || piValue === labelPi) return false;

  return true;
};

const isPiPoint = (
  point: MGChartBuildInput["pointProperties"][number],
  labels: MGChartBuildInput["labels"],
) => {
  const aiValue = (point.pointTypeAi ?? "").toString().toLowerCase();
  const piValue = (point.pointTypePi ?? "").toString().toLowerCase();
  const labelAi = labels.pointClassAi.toLowerCase();
  const labelPi = labels.pointClassPi.toLowerCase();

  if (piValue === "1" || piValue === labelPi) return true;
  if (aiValue === "1" || aiValue === labelAi) return false;

  return false;
};

/**
 * Parse ISO date string từ API → milliseconds timestamp
 * Hỗ trợ cả "2026-02-27T10:48:16.198Z" và "2026-02-27 10:48:00"
 */
export function splitDate(dataDate: string): number {
  const d = new Date(dataDate);
  // Reset giây và ms để khớp với logic gốc (chỉ dùng đến phút)
  return new Date(
    d.getFullYear(),
    d.getMonth(),
    d.getDate(),
    d.getHours(),
    d.getMinutes(),
    0,
  ).getTime();
}

export const getTimeTypeByPeriod = (period: MGRealTimePeriodType) => {
  if (period === MGRealTimePeriod.TIME) return MGRealTimeDisplay.TIME;
  if (period === MGRealTimePeriod.DAY) return MGRealTimeDisplay.DAY;
  return MGRealTimeDisplay.MONTH;
};

export const getTimeRangeByPeriod = ({
  period,
}: {
  period: MGRealTimePeriodType;
}): MGRealTimeRange => {
  const now = new Date();
  const timingHourly = TIMING_HOURLY;
  const viewTypeTimeDays = VIEW_TIME_DAYS;
  const viewTypeDaysMonths = VIEW_DAYS_MONTHS;
  const viewTypeMonthYears = VIEW_MONTH_YEARS;

  if (period === MGRealTimePeriod.TIME) {
    // Giờ dùng làm mốc: nếu phút hiện tại vượt timingHourly thì lấy giờ hiện tại, ngược lại lùi 1
    const baseHour = now.getMinutes() > timingHourly ? now.getHours() : now.getHours() - 1;

    // dateFrom: lùi N ngày từ baseHour
    const oldestDate = computeDay2(
      now.getFullYear(),
      now.getMonth() + 1,
      now.getDate(),
      baseHour,
      -Math.abs(viewTypeTimeDays), // đảm bảo âm
    );

    // dateTo: nếu phút > 30 thì +1 giờ, ngược lại giữ nguyên giờ hiện tại
    const newestHour = now.getMinutes() > 30 ? now.getHours() + 1 : now.getHours();
    const newestDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), newestHour, 0, 0);

    // limitDate: ngưỡng phân biệt lost data vs empty data
    // Nếu phút > timingHourly: lùi 1h so với newestDate, ngược lại lùi 2h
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

    // defaultBaseDate: mốc giờ cuối cùng có thể có data
    const defaultBaseDate = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      baseHour,
      0,
      0,
    );

    return { oldestDate, newestDate, limitDate, defaultBaseDate, step: "hour", stepMs: 3600000 };
  }

  if (period === MGRealTimePeriod.DAY) {
    // dateFrom: lùi N ngày, sau đó reset về 00:00:00
    const oldestDateRaw = computeDay2(
      now.getFullYear(),
      now.getMonth() + 1,
      now.getDate(),
      0, // giờ không quan trọng vì sẽ reset
      -Math.abs(viewTypeDaysMonths),
    );
    const oldestDate = new Date(
      oldestDateRaw.getFullYear(),
      oldestDateRaw.getMonth(),
      oldestDateRaw.getDate(),
      0,
      0,
      0,
    );

    // dateTo = 00:00:00 hôm nay
    const newestDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);

    return {
      oldestDate,
      newestDate,
      defaultBaseDate: newestDate,
      step: "day",
      stepMs: 86400000,
    };
  }

  // MONTH
  // dateFrom: lùi N năm (tháng thứ nhất)
  const oldestDateRaw = computeMonth2(
    now.getFullYear(),
    now.getMonth() + 1,
    now.getDate(),
    -Math.abs(viewTypeMonthYears),
  );
  const oldestDate = new Date(oldestDateRaw.getFullYear(), oldestDateRaw.getMonth(), 1, 0, 0, 0);

  // dateTo = ngày 1 của tháng hiện tại
  const newestDate = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0);

  return {
    oldestDate,
    newestDate,
    defaultBaseDate: newestDate,
    step: "month",
    stepMs: 0,
  };
};

/**
 * Tính timestamp tiếp theo theo period
 */
function stepNext(ts: number, period: MGRealTimePeriodType): number {
  const d = new Date(ts);
  if (period === MGRealTimePeriod.TIME) {
    return computeDate(d.getFullYear(), d.getMonth() + 1, d.getDate(), d.getHours(), 1).getTime();
  }
  if (period === MGRealTimePeriod.DAY) {
    return computeDay(d.getFullYear(), d.getMonth() + 1, d.getDate(), 1).getTime();
  }
  // MONTH
  return computeMonth(d.getFullYear(), d.getMonth() + 1, 1, 0, 1).getTime();
}

/**
 * So sánh timestamp hiện tại với timestamp trước đó.
 * Nếu có khoảng trống → trả về danh sách các timestamp bị thiếu.
 */
export function checkLostData(
  prevTimestamp: number,
  currentTimestamp: number,
  period: MGRealTimePeriodType,
): number[] {
  const lost: number[] = [];
  let cursor = stepNext(prevTimestamp, period);
  let iterations = 0;

  while (cursor < currentTimestamp) {
    iterations++;
    if (iterations > 5000) {
      break;
    }
    lost.push(cursor);
    const nextCursor = stepNext(cursor, period);
    if (nextCursor <= cursor) break;
    cursor = nextCursor;
  }

  return lost;
}

/**
 * Điền khoảng trống từ `fromTs` (exclusive) đến `toTs` (exclusive).
 * - Nếu ts < limitTs → đánh dấu là lost data
 * - Nếu ts >= limitTs → empty data bình thường (value = 0, không lost)
 * - limitTs chỉ dùng cho period TIME (phần cuối)
 */

function fillEmptyRange(
  fromTs: number,
  toTs: number,
  period: MGRealTimePeriodType,
  limitTs?: number,
): MGRealTimeFillEmpty {
  const emptyPoints: { ts: number; isLost: boolean }[] = [];
  let cursor = stepNext(fromTs, period);
  let iterations = 0;

  while (cursor < toTs) {
    iterations++;
    if (iterations > 5000) {
      break;
    }
    const isLost = limitTs !== undefined ? cursor < limitTs : true;
    emptyPoints.push({ ts: cursor, isLost });
    const nextCursor = stepNext(cursor, period);
    if (nextCursor <= cursor) {
      break;
    }
    cursor = nextCursor;
  }

  return { emptyPoints };
}

export function selectAnalogData(
  response: {
    analogDataHourly: MGRealtimeAnalogHourlyRecord[][];
    analogDataDaily: MGRealtimeAnalogDailyRecord[][];
    analogDataMonthly: MGRealtimeAnalogMonthlyRecord[][];
  },
  period: MGRealTimePeriodType,
) {
  if (period === MGRealTimePeriod.TIME) return response.analogDataHourly;
  if (period === MGRealTimePeriod.DAY) return response.analogDataDaily;
  return response.analogDataMonthly;
}

export function selectPulseData(
  response: {
    pulseDataHourly: MGRealtimePulseHourlyRecord[][];
    pulseDataDaily: MGRealtimePulseDailyRecord[][];
    pulseDataMonthly: MGRealtimePulseMonthlyRecord[][];
  },
  period: MGRealTimePeriodType,
) {
  if (period === MGRealTimePeriod.TIME) return response.pulseDataHourly;
  if (period === MGRealTimePeriod.DAY) return response.pulseDataDaily;
  return response.pulseDataMonthly;
}

function getAnalogValues(
  record:
    | MGRealtimeAnalogHourlyRecord
    | MGRealtimeAnalogDailyRecord
    | MGRealtimeAnalogMonthlyRecord,
  period: MGRealTimePeriodType,
): { avg: number; max: number; min: number } {
  if (period === MGRealTimePeriod.TIME) {
    const r = record as MGRealtimeAnalogHourlyRecord;
    return {
      avg: r.analogHourlyAverage ?? 0,
      max: r.analogHourlyMax ?? 0,
      min: r.analogHourlyMin ?? 0,
    };
  }
  if (period === MGRealTimePeriod.DAY) {
    const r = record as MGRealtimeAnalogDailyRecord;
    return {
      avg: r.analogDailyAverage ?? 0,
      max: r.analogDailyMax ?? 0,
      min: r.analogDailyMin ?? 0,
    };
  }
  const r = record as MGRealtimeAnalogMonthlyRecord;
  return {
    avg: r.analogMonthlyAverage ?? 0,
    max: r.analogMonthlyMax ?? 0,
    min: r.analogMonthlyMin ?? 0,
  };
}

function getPulseValue(
  record: MGRealtimePulseHourlyRecord | MGRealtimePulseDailyRecord | MGRealtimePulseMonthlyRecord,
  period: MGRealTimePeriodType,
): number {
  if (period === MGRealTimePeriod.TIME)
    return (record as MGRealtimePulseHourlyRecord).pulseValueHour ?? 0;
  if (period === MGRealTimePeriod.DAY)
    return (record as MGRealtimePulseDailyRecord).pulseValueDay ?? 0;
  return (record as MGRealtimePulseMonthlyRecord).pulseValueMonth ?? 0;
}

export function buildAiSeriesData(
  records: (
    | MGRealtimeAnalogHourlyRecord
    | MGRealtimeAnalogDailyRecord
    | MGRealtimeAnalogMonthlyRecord
  )[],
  period: MGRealTimePeriodType,
  timeRange: MGRealTimeRange,
): MGRealTimeAiSeriesResult {
  const candlestick: MGRealTimeOHLCPoint[] = [];
  const average: MGRealTimeLinePoint[] = [];
  const lostTimestamps: number[] = [];

  const { oldestDate, newestDate, limitDate, defaultBaseDate } = timeRange;
  const oldestTs = oldestDate.getTime();
  const newestTs = newestDate.getTime();
  const limitTs = limitDate?.getTime();
  const defaultTs = defaultBaseDate.getTime();

  function pushEmpty(ts: number): void {
    candlestick.push([ts, 0, 0, 0, 0]);
    average.push([ts, 0]);
  }

  function pushLost(ts: number): void {
    lostTimestamps.push(ts);
    pushEmpty(ts);
  }

  // Không có data → điền toàn bộ range
  if (records.length === 0) {
    pushLost(oldestTs);
    const { emptyPoints: pastPoints } = fillEmptyRange(oldestTs, defaultTs + 1, period);
    for (const p of pastPoints) {
      if (p.ts !== oldestTs) pushLost(p.ts);
    }
    const { emptyPoints: futurePoints } = fillEmptyRange(defaultTs, newestTs, period, limitTs);
    for (const p of futurePoints) {
      if (p.isLost) pushLost(p.ts);
      else pushEmpty(p.ts);
    }
    return { candlestick, average, lostTimestamps };
  }

  const firstTs = splitDate(records[0].dataDate);
  const lastTs = splitDate(records[records.length - 1].dataDate);

  // 1. Quá khứ: oldestTs → firstTs, tất cả là lost (createEmptyData jdg=true)
  if (oldestTs < firstTs) {
    pushLost(oldestTs);
    const { emptyPoints } = fillEmptyRange(oldestTs, firstTs, period);
    for (const p of emptyPoints) pushLost(p.ts);
  }

  // 2. Duyệt record thực + phát hiện gap (checkLostData)
  let prevTs: number | null = null;
  for (const record of records) {
    const ts = splitDate(record.dataDate);
    if (prevTs !== null) {
      const gaps = checkLostData(prevTs, ts, period);
      for (const gapTs of gaps) pushLost(gapTs);
    }
    const { avg, max, min } = getAnalogValues(record, period);
    candlestick.push([ts, max, max, min, min]);
    average.push([ts, avg]);
    prevTs = ts;
  }

  // 3. Tương lai: lastTs → newestTs (createEmptyData jdg=false)
  if (lastTs < newestTs) {
    const { emptyPoints } = fillEmptyRange(lastTs, newestTs, period, limitTs);
    for (const p of emptyPoints) {
      if (p.isLost) pushLost(p.ts);
      else pushEmpty(p.ts);
    }
  }

  return { candlestick, average, lostTimestamps };
}

// ============================================================
// buildPiSeriesData — xây dựng data cho 1 point Pulse
// Tương đương: createPiData() trong code gốc
// ============================================================

export function buildPiSeriesData(
  records: (
    | MGRealtimePulseHourlyRecord
    | MGRealtimePulseDailyRecord
    | MGRealtimePulseMonthlyRecord
  )[],
  period: MGRealTimePeriodType,
  timeRange: MGRealTimeRange,
): MGRealTimePiSeriesResult {
  const column: MGRealTimeLinePoint[] = [];
  const lostTimestamps: number[] = [];

  const { oldestDate, newestDate, limitDate, defaultBaseDate } = timeRange;
  const oldestTs = oldestDate.getTime();
  const newestTs = newestDate.getTime();
  const limitTs = limitDate?.getTime();
  const defaultTs = defaultBaseDate.getTime();

  function pushEmpty(ts: number): void {
    column.push([ts, 0]);
  }

  function pushLost(ts: number): void {
    lostTimestamps.push(ts);
    pushEmpty(ts);
  }

  // Không có data
  if (records.length === 0) {
    pushLost(oldestTs);
    const { emptyPoints: pastPoints } = fillEmptyRange(oldestTs, defaultTs + 1, period);
    for (const p of pastPoints) {
      if (p.ts !== oldestTs) pushLost(p.ts);
    }
    const { emptyPoints: futurePoints } = fillEmptyRange(defaultTs, newestTs, period, limitTs);
    for (const p of futurePoints) {
      if (p.isLost) pushLost(p.ts);
      else pushEmpty(p.ts);
    }
    return { column, lostTimestamps };
  }

  const firstTs = splitDate(records[0].dataDate);
  const lastTs = splitDate(records[records.length - 1].dataDate);

  // 1. Quá khứ
  if (oldestTs < firstTs) {
    pushLost(oldestTs);
    const { emptyPoints } = fillEmptyRange(oldestTs, firstTs, period);
    for (const p of emptyPoints) pushLost(p.ts);
  }

  // 2. Duyệt record thực
  let prevTs: number | null = null;
  for (const record of records) {
    const ts = splitDate(record.dataDate);
    if (prevTs !== null) {
      const gaps = checkLostData(prevTs, ts, period);
      for (const gapTs of gaps) pushLost(gapTs);
    }
    column.push([ts, getPulseValue(record, period)]);
    prevTs = ts;
  }

  // 3. Tương lai
  if (lastTs < newestTs) {
    const { emptyPoints } = fillEmptyRange(lastTs, newestTs, period, limitTs);
    for (const p of emptyPoints) {
      if (p.isLost) pushLost(p.ts);
      else pushEmpty(p.ts);
    }
  }

  return { column, lostTimestamps };
}

// ============================================================
// buildAllAiSeries / buildAllPiSeries
// Nhận thẳng array[][] từ selectAnalogData/selectPulseData, map từng point
// ============================================================

export function buildAllAiSeries(
  dataByPoint: ReturnType<typeof selectAnalogData> | undefined,
  period: MGRealTimePeriodType,
  timeRange: MGRealTimeRange,
): MGRealTimeAiSeriesResult[] {
  const normalizedDataByPoint = Array.isArray(dataByPoint) ? dataByPoint : [];
  return normalizedDataByPoint.map((records) =>
    buildAiSeriesData(Array.isArray(records) ? records : [], period, timeRange),
  );
}

export function buildAllPiSeries(
  dataByPoint: ReturnType<typeof selectPulseData> | undefined,
  period: MGRealTimePeriodType,
  timeRange: MGRealTimeRange,
): MGRealTimePiSeriesResult[] {
  const normalizedDataByPoint = Array.isArray(dataByPoint) ? dataByPoint : [];
  return normalizedDataByPoint.map((records) =>
    buildPiSeriesData(Array.isArray(records) ? records : [], period, timeRange),
  );
}

export function buildAiYAxisConfig(
  analogPointProperties: MGRealtimeAnalogPointProperty[],
  pointColors: string[],
  tickMode: MGRealTimeTickModeType,
  scaleMode: MGRealTimeScaleModeType,
  manualScale: number,
): YAxisConfigResult {
  const yAxisOptions: Highcharts.YAxisOptions[] = [];
  const units: string[] = [];
  const yAxisIndexMap: number[] = [];

  // unitList để check trùng đơn vị khi tickMode=UNIT
  // tương đương aiUnitList[] trong code gốc
  const unitList: string[] = [];

  const isGroupByUnit = tickMode === MGRealTimeTickMode.UNIT; // yFlag
  const isManualScale = scaleMode === MGRealTimeScaleMode.MANUAL; // zeroFlag

  let leftIncrementNo = 0;
  let rightIncrementNo = 0;

  analogPointProperties.forEach((prop, index) => {
    const unit = prop.unitName ?? "";
    const unitLabel = `(${unit})`;
    const color = pointColors[index] ?? "#000000";

    // Quyết định trái/phải theo index chẵn/lẻ
    // tương đương oppsiteArr[aiGraphCnt] trong code gốc
    const isOpposite = OPPOSITE_ARR[index] ?? index % 2 !== 0;

    // Tính offsetNo theo left/right
    let offsetNo: number;
    if (!isOpposite) {
      leftIncrementNo++;
      offsetNo = leftIncrementNo;
    } else {
      rightIncrementNo++;
      offsetNo = rightIncrementNo;
    }

    // Tạo yAxis config cơ bản
    // tương đương _yAxis_Ai.push({...}) trong code gốc
    const yAxisBase: Highcharts.YAxisOptions = {
      id: prop.unitName,
      title: {
        rotation: 0,
        text: unitLabel,
        align: "low",
        offset: -15,
        margin: 0,
      },
      labels: {
        formatter(): string {
          return String(this.value);
        },
        style: { color },
      },
      ...(isManualScale ? { min: manualScale } : {}),
      offset: offsetNo * Y_AXIS_OFFSET_AI,
      opposite: isOpposite,
      showLastLabel: true,
      showFirstLabel: false,
    };

    unitList.push(unit);
    units.push(unit);

    // tickMode=UNIT: tìm trục cùng đơn vị đã tồn tại
    // tương đương đoạn if(yFlag) { for(aiUnitList)... } trong code gốc
    if (isGroupByUnit) {
      const existingIndex = unitList.findIndex((u, i) => u === unit && i < index);

      if (existingIndex !== -1) {
        // Tìm thấy trục cùng đơn vị → dùng lại trục cũ, hoàn trả incrementNo
        // tương đương: _yAxis_Ai[aiGraphCnt] = _yAxis_Ai[yAxisNo] trong code gốc
        if (!isOpposite) leftIncrementNo--;
        else rightIncrementNo--;

        // Chỉ lưu index trỏ về trục cũ, KHÔNG push trục mới vào yAxisOptions
        // buildSeriesConfig dùng yAxisIndexMap[i] để gắn đúng trục
        yAxisIndexMap.push(yAxisIndexMap[existingIndex]);
      } else {
        // Chưa có đơn vị này → tạo trục mới
        yAxisIndexMap.push(yAxisOptions.length);
        yAxisOptions.push(yAxisBase);
      }
    } else {
      // tickMode=POINT: mỗi point 1 trục riêng
      yAxisIndexMap.push(yAxisOptions.length);
      yAxisOptions.push(yAxisBase);
    }
  });

  return { yAxisOptions, units, yAxisIndexMap };
}

// ============================================================
// buildPiYAxisConfig
// Tương đương: phần tạo _yAxis_Pi trong createPiGraph() code gốc
// Pi luôn group theo đơn vị (không có yFlag riêng)
// Pi luôn có min=0
// ============================================================

export function buildPiYAxisConfig(
  pulsePointProperties: MGRealtimePulsePointProperty[],
  pointColors: string[],
): YAxisConfigResult {
  const yAxisOptions: Highcharts.YAxisOptions[] = [];
  const units: string[] = [];
  const yAxisIndexMap: number[] = [];

  const unitList: string[] = [];

  let leftIncrementNo = 0;
  let rightIncrementNo = 0;

  pulsePointProperties.forEach((prop, index) => {
    const unit = prop.unitName ?? "";
    const unitLabel = `(${unit})`;
    const color = pointColors[index] ?? "#000000";

    const isOpposite = OPPOSITE_ARR[index] ?? index % 2 !== 0;

    let offsetNo: number;
    if (!isOpposite) {
      leftIncrementNo++;
      offsetNo = leftIncrementNo;
    } else {
      rightIncrementNo++;
      offsetNo = rightIncrementNo;
    }

    const yAxisBase: Highcharts.YAxisOptions = {
      gridLineWidth: 1,
      title: {
        rotation: 0,
        text: unitLabel,
        align: "low",
        offset: -15,
        margin: 0,
      },
      labels: {
        formatter(): string {
          return String(this.value);
        },
        style: { color },
      },
      min: 0, // Pi luôn có min=0
      offset: offsetNo * Y_AXIS_OFFSET_PI,
      opposite: isOpposite,
      showLastLabel: true,
      showFirstLabel: false,
    };

    unitList.push(unit);
    units.push(unit);

    // Pi luôn group theo đơn vị (tương đương createPiGraph luôn check piUnitList)
    const existingIndex = unitList.findIndex((u, i) => u === unit && i < index);

    if (existingIndex !== -1) {
      if (!isOpposite) leftIncrementNo--;
      else rightIncrementNo--;

      // Trỏ về trục cũ, không push trùng vào yAxisOptions
      yAxisIndexMap.push(yAxisIndexMap[existingIndex]);
    } else {
      yAxisIndexMap.push(yAxisOptions.length);
      yAxisOptions.push(yAxisBase);
    }
  });

  return { yAxisOptions, units, yAxisIndexMap };
}

export function buildAiSeriesConfig(
  input: MGChartBuildInput,
  response: Pick<
    MGRealtimeGraphInfoResponse,
    "analogDataHourly" | "analogDataDaily" | "analogDataMonthly"
  >,
  timeRange: MGRealTimeRange,
): AiSeriesConfigResult {
  const {
    period,
    pointProperties,
    analogPointProperties,
    graphColors,
    averageColors,
    tickMode,
    scaleMode,
    manualScale,
    labels,
  } = input;

  // Lọc chỉ lấy Ai points theo thứ tự
  // tương đương pointjdg[i] == pointClassAi trong code gốc
  const aiPoints = pointProperties.filter((p) => isAiPoint(p, labels));

  // Lấy đúng analogPointProperties theo aiPoints
  const aiAnalogProps = aiPoints
    .map((p) => analogPointProperties.find((ap) => ap.pointId === p.pointId))
    .filter((p): p is MGRealtimeAnalogPointProperty => p !== undefined);

  // Màu theo index trong aiPoints (không phải index toàn bộ pointProperties)
  const aiColors = aiPoints.map((_, i) => graphColors[i] ?? "#000000");
  const aiAveColors = aiPoints.map((_, i) => averageColors[i] ?? "#000000");

  // Build Y-axis config
  const yAxisResult = buildAiYAxisConfig(aiAnalogProps, aiColors, tickMode, scaleMode, manualScale);

  // Build data từ Layer 1
  const analogData = selectAnalogData(response, period);
  const allAiResults = buildAllAiSeries(analogData, period, timeRange);

  const series: Highcharts.SeriesOptionsType[] = [];

  aiPoints.forEach((point, i) => {
    const result = allAiResults[i];
    if (!result) return;

    const yAxisNo = yAxisResult.yAxisIndexMap[i] ?? 0;
    const color = aiColors[i];
    const aveColor = aiAveColors[i];
    const aveId = `ave${i}`;

    // 1. Candlestick series (max/min)
    // tương đương _seriesAi.push({ type: 'candlestick', ... }) trong code gốc
    series.push({
      type: "candlestick",
      id: `candle${i}`,
      name: point.pointName,
      color,
      yAxis: yAxisNo,
      data: result.candlestick,
      showInNavigator: false,
    } as Highcharts.SeriesCandlestickOptions);

    // 2. Average line series
    // tương đương _seriesAi.push({ type: 'line', id: 'ave'+i, ... }) trong code gốc
    series.push({
      type: "line",
      id: aveId,
      name: `${point.pointName}${labels.average}`,
      color: aveColor,
      yAxis: yAxisNo,
      data: result.average,
      showInNavigator: true,
      boostThreshold: BOOST_THRESHOLD_SERIES,
    } as Highcharts.SeriesLineOptions);

    // 3. Lost data flags — gộp tất cả timestamps của point vào 1 series
    // Code gốc tạo 1 series per timestamp, ở đây tối ưu thành 1 series per point
    // onSeries trỏ vào id của average line (chỉ có ở Ai)
    if (result.lostTimestamps.length > 0) {
      const sampledLostTimestamps = sampleLostFlags(result.lostTimestamps);
      series.push({
        type: "flags",
        id: `lostAi${i}`,
        name: labels.lostData,
        color,
        showInLegend: false,
        showInNavigator: false,
        data: sampledLostTimestamps.map((ts) => ({ x: ts, title: labels.lostData, color })),
        onSeries: aveId,
        shape: "squarepin",
        enableMouseTracking: false,
      } as Highcharts.SeriesFlagsOptions);
    }
  });

  return { series, yAxisResult };
}

// ============================================================
// buildPiSeriesConfig
// Tương đương: createPiGraph() × N + createPiLostGraph() trong code gốc
// ============================================================

export function buildPiSeriesConfig(
  input: MGChartBuildInput,
  response: Pick<
    MGRealtimeGraphInfoResponse,
    "pulseDataHourly" | "pulseDataDaily" | "pulseDataMonthly"
  >,
  timeRange: MGRealTimeRange,
): PiSeriesConfigResult {
  const { period, pointProperties, pulsePointProperties, graphColors, labels } = input;

  const normalizedPulsePointProperties = Array.isArray(pulsePointProperties)
    ? pulsePointProperties
    : [];

  const pulseData = selectPulseData(response, period);
  const normalizedPulseData = Array.isArray(pulseData) ? pulseData : [];

  // Ưu tiên phân loại theo pointTypePi, fallback sang pulse metadata/data để tránh mất Pi chart khi backend flag sai.
  let piPoints = pointProperties?.filter((p) => isPiPoint(p, labels)) ?? [];
  if (piPoints.length === 0 && normalizedPulsePointProperties.length > 0) {
    const pulsePointIds = new Set(
      normalizedPulsePointProperties
        .map((prop) => Number(prop.pointId))
        .filter((id) => Number.isFinite(id)),
    );
    piPoints = pointProperties.filter((point) => pulsePointIds.has(Number(point.pointId)));
  }

  const pulseRecordsByPointId = new Map<
    number,
    (MGRealtimePulseHourlyRecord | MGRealtimePulseDailyRecord | MGRealtimePulseMonthlyRecord)[]
  >();
  normalizedPulseData.forEach((records) => {
    if (!Array.isArray(records) || records.length === 0) return;
    const pointId = Number(records[0]?.pointId);
    if (!Number.isFinite(pointId)) return;
    pulseRecordsByPointId.set(pointId, records);
  });

  if (piPoints.length === 0 && pulseRecordsByPointId.size > 0) {
    piPoints = pointProperties.filter((point) => pulseRecordsByPointId.has(Number(point.pointId)));
  }

  // index màu Pi bắt đầu từ sau Ai points
  const aiCount = pointProperties?.filter((p) => isAiPoint(p, labels)).length;
  const piColors = piPoints?.map((_, i) => graphColors[aiCount + i] ?? "#000000");

  // Lấy đúng pulsePointProperties theo piPoints
  const piPulseProps: MGRealtimePulsePointProperty[] = piPoints.map(
    (point) =>
      normalizedPulsePointProperties.find((prop) => prop.pointId === point.pointId) ?? {
        pointId: point.pointId,
        unitName: "",
      },
  );

  // Build Y-axis config
  // Pi luôn group theo đơn vị — buildPiYAxisConfig xử lý sẵn
  const yAxisResult = buildPiYAxisConfig(piPulseProps, piColors);

  const series: Highcharts.SeriesOptionsType[] = [];

  piPoints?.forEach((point, i) => {
    const pointId = Number(point.pointId);
    const recordsByPointId = pulseRecordsByPointId.get(pointId);
    const recordsByIndex = Array.isArray(normalizedPulseData[i]) ? normalizedPulseData[i] : [];
    const records = recordsByPointId ?? recordsByIndex;
    const result = buildPiSeriesData(records, period, timeRange);

    const yAxisNo = yAxisResult.yAxisIndexMap[i] ?? 0;
    const color = piColors[i];
    const unit = piPulseProps[i]?.unitName ?? "";

    // 1. Column series
    // tương đương _seriesPi.push({ type: 'column', stack: unit, ... }) trong code gốc
    series.push({
      type: "column",
      id: `pi${i}`,
      name: point.pointName,
      color,
      yAxis: yAxisNo,
      stack: unit, // stack theo đơn vị — tương đương stack: dataPulProList[unitIndex][1]
      data: result.column,
      showInNavigator: true,
      boostThreshold: BOOST_THRESHOLD_SERIES,
    } as Highcharts.SeriesColumnOptions);

    // 2. Lost data flags — gộp tất cả timestamps của point vào 1 series
    // Pi KHÔNG có onSeries (khác với Ai)
    if (result.lostTimestamps.length > 0) {
      const sampledLostTimestamps = sampleLostFlags(result.lostTimestamps);
      series.push({
        type: "flags",
        id: `lostPi${i}`,
        name: labels.lostData,
        color,
        showInLegend: false,
        showInNavigator: false,
        data: sampledLostTimestamps.map((ts) => ({ x: ts, title: labels.lostData, color })),
        shape: "squarepin",
        enableMouseTracking: false,
      } as Highcharts.SeriesFlagsOptions);
    }
  });

  return { series, yAxisResult };
}

export function buildChartConfig(
  input: MGChartBuildInput,
  response: MGRealtimeGraphInfoResponse,
): MGRealTimeChartOutput {
  const { pointProperties, scaleMode, manualScale, labels, period } = input;

  const timeRange = getTimeRangeByPeriod({
    period,
  });

  // Xác định có Ai / Pi point nào không
  // tương đương: aiFlag / piFlag trong code gốc
  const hasAi = pointProperties.some((p) => isAiPoint(p, labels));
  const hasPiByType = pointProperties.some((p) => isPiPoint(p, labels));
  const hasPulsePointProperty =
    Array.isArray(response.pulsePointProperty) && response.pulsePointProperty.length > 0;
  const pulseDataByPeriod = selectPulseData(response, input.period);
  const hasPulseData =
    Array.isArray(pulseDataByPeriod) &&
    pulseDataByPeriod.some((records) => Array.isArray(records) && records.length > 0);
  const shouldBuildPi = hasPiByType || hasPulsePointProperty || hasPulseData;

  // --- Ai ---
  const aiResult = hasAi ? buildAiSeriesConfig(input, response, timeRange) : null;

  // --- Pi ---
  const piResult = shouldBuildPi ? buildPiSeriesConfig(input, response, timeRange) : null;
  const hasPi = (piResult?.series.length ?? 0) > 0;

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
      // manualScale dùng làm min khi scaleMode=MANUAL
      // tương đương: zeroFlag + manualScale trong code gốc
      min: scaleMode === MGRealTimeScaleMode.MANUAL ? manualScale : undefined,
    },
    xRange: {
      min: timeRange.oldestDate.getTime(),
      max: timeRange.newestDate.getTime(),
    },
    hasAi,
    hasPi,
  };
}

export function buildAiTooltipFormatter(
  units: MGRealTimeChartOutput["ai"]["units"],
): Highcharts.TooltipFormatterCallbackFunction {
  return function () {
    const date = Highcharts.dateFormat("%Y-%m-%d %H:%M", this.x as number);
    const rows: string[] = [];

    if (!this.points || this.points.length === 0) return false;

    // ✅ FIX: Build lookup maps O(n) thay vì O(n²) find() mỗi point
    const candleByName = new Map<string, Highcharts.Point>();
    const avgByName = new Map<string, Highcharts.Point>();

    for (const point of this.points) {
      const series = point.series;
      if (series.type === "flags") continue;
      if (series.type === "candlestick") {
        candleByName.set(series.name, point as unknown as Highcharts.Point);
      } else if (series.type === "line") {
        // Lấy baseName bằng cách bỏ suffix
        const baseName = series.name
          .replace(/\s*\(?Average\)?\s*$/i, "")
          .replace(/\s*（Average）\s*$/, "");
        avgByName.set(baseName, point as unknown as Highcharts.Point);
      }
    }

    const seenNames = new Set<string>();
    let unitIndex = 0;

    for (const point of this.points) {
      const series = point.series;
      if (series.type === "flags") continue;

      const rawName = series.name;
      const baseName = rawName
        .replace(/\s*\(?Average\)?\s*$/i, "")
        .replace(/\s*（Average）\s*$/, "");
      if (seenNames.has(baseName)) continue;
      seenNames.add(baseName);

      const color = series.color ?? "#000";
      const avgPoint = avgByName.get(baseName);
      const candlePoint = candleByName.get(baseName) as
        | (Highcharts.Point & { high?: number; low?: number })
        | undefined;

      const avg = avgPoint?.y ?? 0;
      const high = candlePoint?.high ?? 0;
      const low = candlePoint?.low ?? 0;
      const unit = units[unitIndex] ?? "";
      unitIndex++;

      rows.push(
        `<tr>
          <td style="padding:2px 6px 2px 0">
            <span style="color:${color}">●</span>
            <b>${baseName}</b>
          </td>
          <td style="padding:2px 4px;text-align:right">Avg: <b>${Highcharts.numberFormat(avg, 2)}</b>${unit}</td>
          <td style="padding:2px 4px;text-align:right">Max: <b>${Highcharts.numberFormat(high, 2)}</b></td>
          <td style="padding:2px 4px;text-align:right">Min: <b>${Highcharts.numberFormat(low, 2)}</b></td>
        </tr>`,
      );
    }

    if (rows.length === 0) return false;

    return `
      <div style="font-size:9pt;min-width:280px">
        <div style="margin-bottom:4px;font-weight:bold;border-bottom:1px solid #ccc;padding-bottom:2px">
          ${date}
        </div>
        <table style="border-collapse:collapse;width:100%">
          ${rows.join("")}
        </table>
      </div>
    `;
  };
}

export function buildPiTooltipFormatter(
  units: MGRealTimeChartOutput["pi"]["units"],
): Highcharts.TooltipFormatterCallbackFunction {
  return function () {
    const date = Highcharts.dateFormat("%Y-%m-%d %H:%M", this.x as number);

    const rows: string[] = [];

    this.points?.forEach((point, i) => {
      const series = point.series;
      if (series.type === "flags") return;

      const color = series.color ?? "#000";
      const value = point.y ?? 0;
      const unit = units[i] ?? "";

      rows.push(
        `<tr>
          <td style="padding:2px 6px 2px 0">
            <span style="color:${color}">●</span>
            <b>${series.name}</b>
          </td>
          <td style="padding:2px 4px;text-align:right"><b>${Highcharts.numberFormat(value, 2)}</b>${unit}</td>
        </tr>`,
      );
    });

    if (rows.length === 0) return false;

    return `
      <div style="font-size:9pt;min-width:200px">
        <div style="margin-bottom:4px;font-weight:bold;border-bottom:1px solid #ccc;padding-bottom:2px">
          ${date}
        </div>
        <table style="border-collapse:collapse;width:100%">
          ${rows.join("")}
        </table>
      </div>
    `;
  };
}
