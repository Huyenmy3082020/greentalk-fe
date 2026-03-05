import Highcharts from "highcharts/highstock";

import {
  AI_Y_AXIS_OFFSET,
  OPPOSITE_ARR,
  PI_Y_AXIS_OFFSET,
  TIMING_HOURLY,
} from "./o-management-history.constant";

import { DEMAND_POINT_AVG_COLORS, DEMAND_POINT_SELECTED_COLORS } from "@/lib/configs";
import { formatDateTime } from "@/lib/helpers";
import {
  type DemandPointSelect,
  type MGHistoryAnalogRecord,
  type MGHistoryChartOutput,
  type MGHistoryRequestBody,
  type MGHistoryRequestKey,
  type MGHistoryResponse,
  type MGPointProperty,
  type MGHistoryPulseRecord,
  type MGHistoryDisplayType,
  type MGHistoryPeriodType,
  MGHistoryDisplay,
  type MGHistoryChartInput,
  type MGHistoryChartLabels,
  type ManagementHistoryNormalizedData,
  type ClassAxis,
  MGHistoryZoom,
  MGHistoryPeriod,
} from "@/types";

/**
 * Hàm dùng để chuyển đổi period UI sang displayType theo chuẩn API history.
 * @param period - Kiểu hiển thị hiện tại của màn hình (`time`, `day`, `month`).
 * @returns Giá trị `displayType` dạng số tương ứng (`0`, `1`, `2`).
 */
export const mapPeriodToHistoryDisplayType = (
  period: MGHistoryPeriodType,
): MGHistoryDisplayType => {
  if (period === MGHistoryPeriod.TIME) return MGHistoryDisplay.TIME;
  if (period === MGHistoryPeriod.DAY) return MGHistoryDisplay.DAY;
  return MGHistoryDisplay.MONTH;
};

/**
 * Hàm dùng để tạo request body cho API history từ điểm đã chọn.
 * @param period - Kiểu hiển thị hiện tại của màn hình.
 * @param points - Danh sách điểm đã chọn từ popup.
 * @returns Request body đúng schema API `get-management-history`.
 */
export const buildManagementHistoryParams = (
  period: MGHistoryPeriodType,
  points: DemandPointSelect[],
): MGHistoryRequestBody => {
  const keys = points?.map((point) => {
    const date = normalizeRequestDate(point.date);
    return {
      pointId: Number(point.pointId),
      date,
    };
  });

  return {
    displayType: mapPeriodToHistoryDisplayType(period),
    keys,
  };
};

/**
 * Hàm dùng để tính lại vị trí offset Y-axis khi bật/tắt legend.
 * @param yAxisArray - Danh sách unit theo thứ tự y-axis.
 * @param yAxisView - Trạng thái hiển thị của từng y-axis.
 * @param unitFlag - Cờ gom trục theo unit (`true`) hoặc theo point (`false`).
 * @param offset - Bước dịch chuyển offset của mỗi trục.
 * @returns Danh sách offset mới cho từng y-axis.
 */
export const adjustHistoryYAxisOffset = (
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

  const redrawOffsets = Array.from({ length: yAxisArray.length }, () => offset);

  leftIndex = 0;
  rightIndex = 0;
  let offsetLeft = 0;
  let offsetRight = 0;

  for (let i = 0; i < redrawOffsets.length; i++) {
    if (i % 2 === 0) {
      if (!unitFlag) {
        if (yAxisArray[i] === leftGroup[leftIndex]) {
          if (yAxisView[i]) {
            offsetLeft += offset;
            redrawOffsets[i] = offsetLeft;
          } else {
            redrawOffsets[i] = 0;
          }
        }
      } else {
        let upperFlag = true;
        for (let j = 0; j < redrawOffsets.length; j++) {
          if (yAxisArray[j] === leftGroup[leftIndex]) {
            if (view[leftGroup[leftIndex]]) {
              if (upperFlag) {
                offsetLeft += offset;
                upperFlag = false;
              }
              redrawOffsets[j] = offsetLeft;
            } else {
              redrawOffsets[j] = 0;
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
            redrawOffsets[i] = offsetRight;
          } else {
            redrawOffsets[i] = 0;
          }
        }
      } else {
        let upperFlag = true;
        for (let j = 0; j < redrawOffsets.length; j++) {
          if (yAxisArray[j] === rightGroup[rightIndex]) {
            if (view[rightGroup[rightIndex]]) {
              if (upperFlag) {
                offsetRight += offset;
                upperFlag = false;
              }
              redrawOffsets[j] = offsetRight;
            } else {
              redrawOffsets[j] = 0;
            }
          }
        }
      }
      rightIndex++;
    }
  }

  return redrawOffsets;
};

/**
 * Hàm dùng để chuyển response API history thành dữ liệu Highcharts cho AI/PI.
 * @param input - Tập tham số gồm period, labels, payload API và request keys.
 * @returns Dữ liệu chart đã build đầy đủ series, yAxis, range, hasAi, hasPi.
 */
export const buildManagementHistoryCharts = ({
  period,
  labels,
  payload,
  requestKeys,
  now = new Date(),
}: MGHistoryChartInput): MGHistoryChartOutput => {
  const normalized = normalizeHistoryResponse(payload, period);
  const pointContexts = buildPointContexts(normalized.pointProperties, requestKeys, now);

  const aiPointDates = pointContexts
    .filter((context) => isAiPoint(context.point, labels))
    .map((context) => context.requestDate);
  const piPointDates = pointContexts
    .filter((context) => isPiPoint(context.point, labels))
    .map((context) => context.requestDate);

  const aiAxis = buildClassAxis(period, aiPointDates, now);
  const piAxis = buildClassAxis(period, piPointDates, now);

  const aiXRange = getAxisRange(aiAxis.timestamps);
  const piXRange = getAxisRange(piAxis.timestamps);

  const analogUnitMap = new Map<number, string>();
  normalized.analogPointProperties?.forEach((item) => {
    analogUnitMap.set(item.pointId, item.unitName ?? "");
  });

  const pulseUnitMap = new Map<number, string>();
  normalized.pulsePointProperties?.forEach((item) => {
    pulseUnitMap.set(item.pointId, item.unitName ?? "");
  });

  const aiSeries: Highcharts.SeriesOptionsType[] = [];
  const aiFlags: Highcharts.SeriesOptionsType[] = [];
  const piSeries: Highcharts.SeriesOptionsType[] = [];
  const piFlags: Highcharts.SeriesOptionsType[] = [];
  const aiYAxis: Highcharts.YAxisOptions[] = [];
  const piYAxis: Highcharts.YAxisOptions[] = [];
  const aiUnits: string[] = [];
  const piUnits: string[] = [];

  let aiGraphIndex = 0;
  let aiLeftOffset = 0;
  let aiRightOffset = 0;
  let aiRecordRowIndex = 0;

  let piGraphIndex = 0;
  let piLeftOffset = 0;
  let piRightOffset = 0;
  let piRecordRowIndex = 0;

  const piUnitList: string[] = [];

  pointContexts.forEach((context, pointIndex) => {
    const { point } = context;

    if (isAiPoint(point, labels)) {
      const pointRecords = normalized.analogData[aiRecordRowIndex] ?? [];
      aiRecordRowIndex++;
      const unit = analogUnitMap.get(point.pointId) ?? "";
      const graphColor =
        DEMAND_POINT_SELECTED_COLORS[pointIndex % DEMAND_POINT_SELECTED_COLORS.length];
      const averageColor = DEMAND_POINT_AVG_COLORS[pointIndex % DEMAND_POINT_AVG_COLORS.length];
      const averageSeriesId = `history-ave-${context.key}`;
      const yAxisIndex = aiYAxis.length;

      aiUnits.push(unit);

      const axisStep = aiGraphIndex % 2 === 0 ? ++aiLeftOffset : ++aiRightOffset;
      aiYAxis.push({
        id: context.key,
        title: {
          rotation: 0,
          text: unit ? `(${unit})` : "()",
          align: "low",
          offset: OPPOSITE_ARR[aiGraphIndex] ? 5 : 15,
          margin: 0,
          style: { color: averageColor, fontSize: "12px" },
        },
        labels: {
          style: {
            color: averageColor,
          },
        },
        offset: axisStep * AI_Y_AXIS_OFFSET,
        opposite: OPPOSITE_ARR[aiGraphIndex] ?? false,
        showEmpty: true,
        showLastLabel: true,
        showFirstLabel: false,
      });

      const pointSeries = buildAnalogPointSeries(pointRecords, period, aiAxis);

      aiSeries.push({
        type: "candlestick",
        id: `history-candle-${context.key}`,
        name: point.pointName,
        color: graphColor,
        upColor: graphColor,
        lineColor: averageColor,
        upLineColor: graphColor,
        yAxis: yAxisIndex,
        data: pointSeries.candlestickData,
      });

      aiSeries.push({
        type: "line",
        id: averageSeriesId,
        name: `${point.pointName}${labels.average}`,
        color: averageColor,
        yAxis: yAxisIndex,
        data: pointSeries.averageData,
        lineWidth: 2,
        zIndex: 3,
        marker: {
          symbol: "circle",
          lineWidth: 2,
          lineColor: averageColor,
          fillColor: "var(--color-white)",
          enabled: true,
          radius: 3,
        },
      });

      pointSeries.lostTimestamps.forEach((timestamp) => {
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
          onSeries: averageSeriesId,
          shape: "squarepin",
          enableMouseTracking: false,
        });
      });

      aiGraphIndex++;
      return;
    }

    if (isPiPoint(point, labels)) {
      const pointRecords = normalized.pulseData[piRecordRowIndex] ?? [];
      piRecordRowIndex++;
      const unit = pulseUnitMap.get(point.pointId) ?? "";
      const graphColor =
        DEMAND_POINT_SELECTED_COLORS[pointIndex % DEMAND_POINT_SELECTED_COLORS.length];

      const axisStep = piGraphIndex % 2 === 0 ? ++piLeftOffset : ++piRightOffset;

      piUnits.push(unit);

      piYAxis.push({
        gridLineWidth: 1,
        title: {
          rotation: 0,
          text: unit ? `(${unit})` : "()",
          align: "low",
          offset: OPPOSITE_ARR[piGraphIndex] ? 5 : 15,
          margin: 0,
          style: {
            color: graphColor,
            fontSize: "12px",
          },
        },
        labels: {
          style: {
            color: graphColor,
          },
        },
        min: 0,
        offset: axisStep * PI_Y_AXIS_OFFSET,
        opposite: OPPOSITE_ARR[piGraphIndex] ?? false,
        showEmpty: true,
        showLastLabel: true,
        showFirstLabel: false,
      });

      piUnitList[piYAxis.length - 1] = unit;

      let yAxisNo = piYAxis.length - 1;
      for (let i = 0; i < piUnitList.length; i++) {
        if (piUnitList[i] === unit) {
          yAxisNo = i;
          if (i !== piGraphIndex) {
            piYAxis[piGraphIndex].opposite = piYAxis[yAxisNo].opposite;
            if (piGraphIndex % 2 === 0) {
              piLeftOffset--;
            } else {
              piRightOffset--;
            }
          }
          break;
        }
      }
      piYAxis[piGraphIndex] = piYAxis[yAxisNo];

      const pointSeries = buildPulsePointSeries(pointRecords, period, piAxis);

      piSeries.push({
        type: "column",
        id: `history-pi-${context.key}`,
        name: point.pointName,
        color: graphColor,
        yAxis: yAxisNo,
        stack: unit,
        borderColor: graphColor,
        data: pointSeries.seriesData,
      });

      pointSeries.lostTimestamps.forEach((timestamp) => {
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

  const minCandidates = [aiXRange.min, piXRange.min].filter(
    (v): v is number => typeof v === "number",
  );
  const maxCandidates = [aiXRange.max, piXRange.max].filter(
    (v): v is number => typeof v === "number",
  );
  console.log(
    "aiSeries ids:",
    aiSeries.map((s) => ({ type: s.type, id: (s as any).id })),
  );
  console.log(
    "aiFlags onSeries:",
    aiFlags.map((f) => ({ onSeries: (f as any).onSeries })),
  );
  return {
    ai: {
      series: aiSeries,
      yAxis: aiYAxis,
      units: aiUnits,
      xRange: aiXRange,
    },
    pi: {
      series: piSeries,
      yAxis: piYAxis,
      units: piUnits,
      xRange: piXRange,
    },
    range: {
      min: minCandidates.length > 0 ? Math.min(...minCandidates) : undefined,
      max: maxCandidates.length > 0 ? Math.max(...maxCandidates) : undefined,
    },
    hasAi: aiSeries.length > 0,
    hasPi: piSeries.length > 0,
  };
};

/**
 * Hàm dùng để kiểm tra point thuộc nhóm Ai.
 * @param point - Point property cần phân loại.
 * @param labels - Nhãn phân loại point class theo ngôn ngữ hiện tại.
 * @returns `true` nếu point được phân loại là Ai.
 */
const isAiPoint = (point: MGPointProperty, labels: MGHistoryChartLabels) => {
  const aiValue = (point.pointTypeAi ?? "").toString().toLowerCase();
  const piValue = (point.pointTypePi ?? "").toString().toLowerCase();
  const labelAi = labels.pointClassAi.toLowerCase();
  const labelPi = labels.pointClassPi.toLowerCase();

  if (aiValue === "1" || aiValue === labelAi) return true;
  if (piValue === "1" || piValue === labelPi) return false;

  return true;
};

/**
 * Hàm dùng để kiểm tra point thuộc nhóm Pi.
 * @param point - Point property cần phân loại.
 * @param labels - Nhãn phân loại point class theo ngôn ngữ hiện tại.
 * @returns `true` nếu point được phân loại là Pi.
 */
const isPiPoint = (point: MGPointProperty, labels: MGHistoryChartLabels) => {
  const aiValue = (point.pointTypeAi ?? "").toString().toLowerCase();
  const piValue = (point.pointTypePi ?? "").toString().toLowerCase();
  const labelAi = labels.pointClassAi.toLowerCase();
  const labelPi = labels.pointClassPi.toLowerCase();

  if (piValue === "1" || piValue === labelPi) return true;
  if (aiValue === "1" || aiValue === labelAi) return false;

  return false;
};

/**
 * Hàm dùng để chuẩn hoá date truyền lên API về định dạng `yyyy-MM-dd`.
 * @param rawDate - Giá trị date có thể rỗng hoặc không hợp lệ.
 * @returns Chuỗi ngày hợp lệ cho request history.
 */
const normalizeRequestDate = (rawDate?: string) => {
  if (rawDate) {
    const parsed = new Date(rawDate);
    if (!Number.isNaN(parsed.getTime())) {
      return formatDateTime(parsed, "DISPLAY");
    }
  }

  return formatDateTime(new Date(), "DISPLAY");
};

type PointContext = {
  point: MGPointProperty;
  requestDate: Date;
  key: string;
};

/**
 * Hàm dùng để convert response API history về format dữ liệu chart chuẩn nội bộ.
 * @param payload - Payload API gốc trả về từ backend.
 * @param period - Kiểu hiển thị hiện tại của màn hình.
 * @returns Dữ liệu đã chuẩn hoá gồm point properties, unit properties và record data.
 */
const normalizeHistoryResponse = (
  payload: MGHistoryResponse,
  period: MGHistoryPeriodType,
): ManagementHistoryNormalizedData => {
  const pointProperties =
    payload?.pointProperty?.map((point) => ({
      pointId: point.pointId,
      pointName: point.pointName,
      pointTypeAi: String(point.pointTypeAi ?? ""),
      pointTypePi: String(point.pointTypePi ?? ""),
    })) ?? [];

  const analogPointProperties =
    payload?.analogPointProperty?.map((point) => ({
      pointId: point.pointId,
      unitName: point.unitName ?? "",
    })) ?? [];

  const pulsePointProperties =
    payload?.pulsePointProperty?.map((point) => ({
      pointId: point.pointId,
      unitName: point.unitName ?? "",
    })) ?? [];

  const analogData = normalizeAnalogRecords(payload, period);
  const pulseData = normalizePulseRecords(payload, period);

  return {
    pointProperties,
    analogPointProperties,
    pulsePointProperties,
    analogData,
    pulseData,
  };
};

/**
 * Hàm dùng để chuẩn hoá record analog theo display type.
 * @param payload - Payload API gốc chứa analog records theo từng period.
 * @param period - Kiểu hiển thị hiện tại của màn hình.
 * @returns Danh sách analog record theo từng point instance trong request.
 */
const normalizeAnalogRecords = (
  payload: MGHistoryResponse,
  period: MGHistoryPeriodType,
): MGHistoryAnalogRecord[][] => {
  if (period === MGHistoryPeriod.TIME) {
    return mapRecordRows(payload?.analogDataHourly, (record) => ({
      pointId: Number(record.pointId),
      dataDate: toIsoDateString(record.dataDate),
      average: Number(record.analogHourlyAverage ?? 0),
      max: Number(record.analogHourlyMax ?? 0),
      min: Number(record.analogHourlyMin ?? 0),
    }));
  }

  if (period === MGHistoryPeriod.DAY) {
    return mapRecordRows(payload?.analogDataDaily, (record) => ({
      pointId: Number(record.pointId),
      dataDate: toIsoDateString(record.dataDate),
      average: Number(record.analogDailyAverage ?? 0),
      max: Number(record.analogDailyMax ?? 0),
      min: Number(record.analogDailyMin ?? 0),
    }));
  }

  return mapRecordRows(payload?.analogDataMonthly, (record) => ({
    pointId: Number(record.pointId),
    dataDate: toIsoDateString(record.dataDate),
    average: Number(record.analogMonthlyAverage ?? 0),
    max: Number(record.analogMonthlyMax ?? 0),
    min: Number(record.analogMonthlyMin ?? 0),
  }));
};

/**
 * Hàm dùng để chuẩn hoá record pulse theo display type.
 * @param payload - Payload API gốc chứa pulse records theo từng period.
 * @param period - Kiểu hiển thị hiện tại của màn hình.
 * @returns Danh sách pulse record theo từng point instance trong request.
 */
const normalizePulseRecords = (
  payload: MGHistoryResponse,
  period: MGHistoryPeriodType,
): MGHistoryPulseRecord[][] => {
  if (period === MGHistoryPeriod.TIME) {
    return mapRecordRows(payload?.pulseDataHourly, (record) => ({
      pointId: Number(record.pointId),
      dataDate: toIsoDateString(record.dataDate),
      value: Number(record.pulseValueHour ?? 0),
    }));
  }

  if (period === MGHistoryPeriod.DAY) {
    return mapRecordRows(payload?.pulseDataDaily, (record) => ({
      pointId: Number(record.pointId),
      dataDate: toIsoDateString(record.dataDate),
      value: Number(record.pulseValueDay ?? 0),
    }));
  }

  return mapRecordRows(payload?.pulseDataMonthly, (record) => ({
    pointId: Number(record.pointId),
    dataDate: toIsoDateString(record.dataDate),
    value: Number(record.pulseValueMonth ?? 0),
  }));
};

/**
 * Hàm dùng để map dữ liệu record 2 chiều từ API mà vẫn giữ nguyên cấu trúc theo row.
 * @param records - Mảng 2 chiều record trả về từ backend.
 * @param mapper - Hàm chuẩn hoá mỗi record.
 * @returns Mảng record 2 chiều đã chuẩn hoá.
 */
const mapRecordRows = <TInput, TOutput>(
  records: TInput[][] | undefined,
  mapper: (record: TInput) => TOutput,
) => {
  return records?.map((row) => (row ?? []).map((record) => mapper(record))) ?? [];
};

/**
 * Hàm dùng để chuẩn hoá chuỗi thời gian sang ISO string.
 * @param rawDate - Chuỗi thời gian đầu vào từ API.
 * @returns ISO string hợp lệ dùng nội bộ.
 */
const toIsoDateString = (rawDate: string) => {
  const parsed = new Date(rawDate);
  if (!Number.isNaN(parsed.getTime())) return parsed.toISOString();
  return new Date().toISOString();
};

/**
 * Hàm dùng để dựng ngữ cảnh point instance theo request key tương ứng.
 * Response history không trả về date, nên date phải lấy từ request keys.
 * @param points - Danh sách point trả về từ API.
 * @param requestKeys - Danh sách key đã gửi lên API.
 * @param now - Thời điểm hiện tại dùng làm fallback.
 * @returns Danh sách point context chứa date tham chiếu và key duy nhất từng instance.
 */
const buildPointContexts = (
  points: MGPointProperty[],
  requestKeys: MGHistoryRequestKey[],
  now: Date,
): PointContext[] => {
  const fallbackDateText = formatDateTime(now, "DISPLAY");
  const fallbackDate = new Date(now.getTime());

  const parsedRequestKeys = requestKeys.map((key) => {
    const requestDate = parseRequestKeyDate(key.date) ?? fallbackDate;
    return {
      pointId: Number(key.pointId),
      requestDate,
      requestDateText: formatDateTime(requestDate, "DISPLAY") || fallbackDateText,
    };
  });

  const contextDates: Date[] = Array.from(
    { length: points.length },
    () => new Date(fallbackDate.getTime()),
  );
  const contextDateTexts: string[] = Array.from({ length: points.length }, () => fallbackDateText);
  const queueByPointId = new Map<number, Array<{ date: Date; text: string }>>();

  parsedRequestKeys.forEach((requestKey) => {
    const queue = queueByPointId.get(requestKey.pointId) ?? [];
    queue.push({
      date: requestKey.requestDate,
      text: requestKey.requestDateText,
    });
    queueByPointId.set(requestKey.pointId, queue);
  });

  points.forEach((point, index) => {
    const queue = queueByPointId.get(Number(point.pointId));
    const matched = queue?.shift();
    if (!matched) return;

    contextDates[index] = matched.date;
    contextDateTexts[index] = matched.text;
  });

  return points.map((point, index) => ({
    point,
    requestDate: contextDates[index],
    key: buildPointContextKey(Number(point.pointId), contextDateTexts[index], index),
  }));
};

/**
 * Hàm parse date từ request key theo local date (yyyy-MM-dd).
 * @param rawDate - Chuỗi date trong request key.
 * @returns Date hợp lệ hoặc undefined nếu parse lỗi.
 */
const parseRequestKeyDate = (rawDate?: string) => {
  if (!rawDate) return undefined;

  const normalized = rawDate.trim().replace(/\//g, "-");
  const matched = normalized.match(/^(\d{4})-(\d{2})-(\d{2})$/);

  if (matched) {
    const year = Number(matched[1]);
    const month = Number(matched[2]);
    const day = Number(matched[3]);
    if (Number.isFinite(year) && Number.isFinite(month) && Number.isFinite(day)) {
      return new Date(year, month - 1, day, 0, 0, 0, 0);
    }
  }

  const parsed = new Date(rawDate);
  if (Number.isNaN(parsed.getTime())) return undefined;
  return new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate(), 0, 0, 0, 0);
};

/**
 * Hàm tạo key duy nhất cho từng point instance để tránh trùng series id.
 * @param pointId - Point ID của record.
 * @param requestDateText - Date tương ứng từ request keys.
 * @param index - Vị trí point trong danh sách response.
 * @returns Key duy nhất cho point instance.
 */
const buildPointContextKey = (pointId: number, requestDateText: string, index: number) => {
  const safeDateText = requestDateText.replace(/[^0-9A-Za-z_-]/g, "-");
  return `${pointId}-${safeDateText}-${index}`;
};

/**
 * Hàm dùng để lấy min/max timestamp trực tiếp từ trục đã build.
 * Hiệu quả hơn mapSeriesRange vì không cần duyệt qua toàn bộ data points.
 * @param timestamps - Danh sách timestamp đã được build theo period.
 * @returns min/max timestamp của trục X.
 */
const getAxisRange = (
  timestamps: number[],
): { min: number | undefined; max: number | undefined } => {
  if (timestamps.length === 0) return { min: undefined, max: undefined };

  return {
    min: timestamps[0],
    max: timestamps[timestamps.length - 1],
  };
};

/**
 * Hàm dùng để xây dựng trục thời gian chuẩn theo logic compare.js cho từng class Ai/Pi.
 * @param period - Kiểu hiển thị hiện tại (`time`, `day`, `month`).
 * @param classDates - Danh sách ngày tham chiếu của các point cùng class.
 * @param now - Thời điểm hiện tại để xác định vùng quá khứ/tương lai.
 * @param timingHourly - Ngưỡng phút để xác định giờ hiện tại (lấy từ config, default 30).
 * @returns Trục timestamp chuẩn và hàm kiểm tra slot quá khứ.
 */
const buildClassAxis = (period: MGHistoryPeriodType, classDates: Date[], now: Date): ClassAxis => {
  const fallbackDate = classDates[0] ?? now;
  const baseDate = getAxisBaseDate(classDates, fallbackDate);

  // ─── TIME (radioVal = 0): 24 slots, mỗi slot là 1 giờ ───────────────────
  if (period === MGHistoryPeriod.TIME) {
    const timestamps: number[] = [];
    for (let hour = 0; hour <= 23; hour++) {
      timestamps.push(
        new Date(
          baseDate.getFullYear(),
          baseDate.getMonth(),
          baseDate.getDate(),
          hour,
          0,
          0,
        ).getTime(),
      );
    }

    return {
      timestamps,
      isPastSlot: (timestamp) => {
        // Logic gốc compare.js:
        //   nếu now.getMinutes() > timingHourly → ngưỡng = giờ hiện tại
        //   ngược lại                           → ngưỡng = giờ hiện tại - 1
        const thresholdHour =
          now.getMinutes() > TIMING_HOURLY ? now.getHours() : now.getHours() - 1;

        const threshold = new Date(
          now.getFullYear(),
          now.getMonth(),
          now.getDate(),
          thresholdHour,
          0,
          0,
        );

        return threshold.getTime() > timestamp;
      },
    };
  }

  // ─── DAY (radioVal = 1): slots từ ngày 1 → lastDay của tháng lớn nhất ───
  if (period === MGHistoryPeriod.DAY) {
    // Logic gốc: chọn maxLastDate từ tháng có số ngày cuối tháng LỚN NHẤT.
    // baseDate đã được getAxisBaseDate() chọn đúng rồi, chỉ cần tính lastDay từ nó.
    const maxLastDay = new Date(baseDate.getFullYear(), baseDate.getMonth() + 1, 0).getDate();

    const timestamps: number[] = [];
    for (let day = 1; day <= maxLastDay; day++) {
      timestamps.push(
        new Date(baseDate.getFullYear(), baseDate.getMonth(), day, 0, 0, 0).getTime(),
      );
    }

    return {
      timestamps,
      isPastSlot: (timestamp) => {
        // Logic gốc compare.js:
        //   baseDate (ngưỡng) = ngày 1 của tháng hiện tại
        //   targetDate        = ngày 1 của tháng chứa slot
        //
        //   past nếu: baseDate > targetDate
        //          OR (baseDate == targetDate AND slotDay < now.getDate())
        const slotDate = new Date(timestamp);
        const baseMonthStart = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0);
        const slotMonthStart = new Date(slotDate.getFullYear(), slotDate.getMonth(), 1, 0, 0, 0);

        if (baseMonthStart.getTime() > slotMonthStart.getTime()) return true;
        if (baseMonthStart.getTime() < slotMonthStart.getTime()) return false;
        // Cùng tháng → so sánh ngày
        return slotDate.getDate() < now.getDate();
      },
    };
  }

  // ─── MONTH (radioVal = 2): 12 slots cố định, mỗi slot là ngày 1 của tháng ─
  const timestamps: number[] = [];
  for (let month = 0; month <= 11; month++) {
    timestamps.push(new Date(baseDate.getFullYear(), month, 1, 0, 0, 0).getTime());
  }

  return {
    timestamps,
    isPastSlot: (timestamp) => {
      // Logic gốc compare.js:
      //   baseDate (ngưỡng) = ngày 1/1 của năm hiện tại
      //   targetDate        = ngày 1/1 của năm chứa slot
      //
      //   past nếu: baseYear > slotYear
      //          OR (baseYear == slotYear AND slotMonth < now.getMonth()+1)
      const slotDate = new Date(timestamp);
      const baseYearStart = new Date(now.getFullYear(), 0, 1, 0, 0, 0);
      const slotYearStart = new Date(slotDate.getFullYear(), 0, 1, 0, 0, 0);

      if (baseYearStart.getTime() > slotYearStart.getTime()) return true;
      if (baseYearStart.getTime() < slotYearStart.getTime()) return false;
      // Cùng năm → so sánh tháng (1-based)
      return slotDate.getMonth() + 1 < now.getMonth() + 1;
    },
  };
};

/**
 * Hàm dùng để chọn ngày base cho trục theo logic compare.js (ưu tiên tháng có số ngày lớn hơn).
 * @param dates - Danh sách ngày của các point trong cùng class.
 * @param fallbackDate - Ngày dự phòng khi danh sách rỗng.
 * @returns Ngày base để dựng trục cho class.
 */
const getAxisBaseDate = (dates: Date[], fallbackDate: Date) => {
  if (dates.length === 0) return fallbackDate;

  let selected = dates[0];
  let selectedLastDay = new Date(selected.getFullYear(), selected.getMonth() + 1, 0).getDate();

  for (let i = 1; i < dates.length; i++) {
    const lastDay = new Date(dates[i].getFullYear(), dates[i].getMonth() + 1, 0).getDate();
    if (lastDay > selectedLastDay) {
      selected = dates[i];
      selectedLastDay = lastDay;
    }
  }

  return selected;
};

/**
 * Hàm dùng để tạo series analog (candlestick + average) và lost flags cho một point.
 * @param records - Danh sách analog record của point.
 * @param period - Kiểu hiển thị hiện tại.
 * @param axis - Trục class đã được chuẩn hoá theo compare.js.
 * @returns Data cho candlestick, line average và lost timestamps.
 */
const buildAnalogPointSeries = (
  records: MGHistoryAnalogRecord[],
  period: MGHistoryPeriodType,
  axis: ClassAxis,
) => {
  const slotMap = new Map<number, MGHistoryAnalogRecord>();

  records.forEach((record) => {
    const slotIndex = getSlotIndex(record.dataDate, period);
    if (slotIndex < 0 || slotIndex >= axis.timestamps.length) return;
    slotMap.set(slotIndex, record);
  });

  const sortedIndexes = Array.from(slotMap.keys()).sort((a, b) => a - b);
  const firstIndex = sortedIndexes[0];
  const lastIndex = sortedIndexes[sortedIndexes.length - 1];

  const candlestickData: [number, number, number, number, number][] = [];
  const averageData: [number, number][] = [];
  const lostTimestamps: number[] = [];

  axis.timestamps.forEach((timestamp, index) => {
    const record = slotMap.get(index);
    if (record) {
      candlestickData.push([timestamp, record.max, record.max, record.min, record.min]);
      averageData.push([timestamp, record.average]);
      return;
    }

    const isLost =
      sortedIndexes.length === 0
        ? axis.isPastSlot(timestamp)
        : index < firstIndex || (index > lastIndex ? axis.isPastSlot(timestamp) : true);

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

/**
 * Hàm dùng để tạo series pulse (column) và lost flags cho một point.
 * @param records - Danh sách pulse record của point.
 * @param period - Kiểu hiển thị hiện tại.
 * @param axis - Trục class đã được chuẩn hoá theo compare.js.
 * @returns Data cho cột và danh sách lost timestamps.
 */
const buildPulsePointSeries = (
  records: MGHistoryPulseRecord[],
  period: MGHistoryPeriodType,
  axis: ClassAxis,
) => {
  const slotMap = new Map<number, MGHistoryPulseRecord>();

  records.forEach((record) => {
    const slotIndex = getSlotIndex(record.dataDate, period);
    if (slotIndex < 0 || slotIndex >= axis.timestamps.length) return;
    slotMap.set(slotIndex, record);
  });

  const sortedIndexes = Array.from(slotMap.keys()).sort((a, b) => a - b);
  const firstIndex = sortedIndexes[0];
  const lastIndex = sortedIndexes[sortedIndexes.length - 1];

  const seriesData: [number, number][] = [];
  const lostTimestamps: number[] = [];

  axis.timestamps.forEach((timestamp, index) => {
    const record = slotMap.get(index);
    if (record) {
      seriesData.push([timestamp, record.value]);
      return;
    }

    const isLost =
      sortedIndexes.length === 0
        ? axis.isPastSlot(timestamp)
        : index < firstIndex || (index > lastIndex ? axis.isPastSlot(timestamp) : true);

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

/**
 * Hàm dùng để lấy slot index theo period từ chuỗi date của record.
 * @param rawDate - Chuỗi thời gian của record.
 * @param period - Kiểu hiển thị hiện tại.
 * @returns Slot index tương ứng trên trục chuẩn của period.
 */
const getSlotIndex = (rawDate: string, period: MGHistoryPeriodType) => {
  const parsed = new Date(rawDate);
  if (Number.isNaN(parsed.getTime())) return -1;

  if (period === MGHistoryPeriod.TIME) return parsed.getHours();
  if (period === MGHistoryPeriod.DAY) return parsed.getDate() - 1;
  return parsed.getMonth();
};

const stripAverageName = (seriesName: string): string => {
  return seriesName
    .replace(/\s*\(average\)\s*$/i, "")
    .replace(/\s*\(avg\)\s*$/i, "")
    .replace(/\s*（平均）\s*$/i, "")
    .replace(/\s*\(trung bình\)\s*$/i, "")
    .trim();
};

const toFiniteOrNull = (value: unknown): number | null => {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : null;
};

const formatMetricWithUnit = (value: number | null, unit: string): string => {
  if (value === null) return "-";
  return `${Highcharts.numberFormat(value, -1)}${unit}`;
};

export const buildPointLabel = (point?: DemandPointSelect | null) => {
  if (!point) return "";
  const formattedDate = point.date ? formatDateTime(point.date, "DISPLAY") : "";
  if (formattedDate) return `${point.pointName}(${formattedDate})`;
  return point.pointName ?? "";
};

export const getTooltipDateFormat = (period: MGHistoryPeriodType, locale: string): string => {
  if (period === MGHistoryPeriod.TIME) return "%H:%M";

  if (period === MGHistoryPeriod.DAY) {
    if (locale === "ja") return "%d日";
    if (locale === "vi") return "Ngày %d";
    if (locale === "en") return "Day %d";
    return "%d";
  }

  // MONTH
  if (locale === "ja") return "%m月";
  if (locale === "vi") return "Tháng %m";
  if (locale === "en") return "Month %d";
  return "%m";
};

/**
 * Build AI tooltip formatter with the same visual direction as realtime chart.
 */
export const buildHistoryAiTooltipFormatter = ({
  unitsRef,
  period,
  locale,
}: {
  unitsRef: React.RefObject<string[]>;
  period: MGHistoryPeriodType;
  locale: string;
}): Highcharts.TooltipFormatterCallbackFunction => {
  return function historyAiTooltipFormatter() {
    if (!this.points || this.points.length === 0) return false;
    const units = unitsRef.current ?? [];

    const timestamp = Number(this.x ?? this.points[0]?.x ?? Date.now());
    const dateLabel = Highcharts.dateFormat(getTooltipDateFormat(period, locale), timestamp);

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
      const yAxisIndex = Number(series.options.yAxis ?? 0);
      const baseLabel = stripAverageName(series.name);
      const key = `${yAxisIndex}:${baseLabel}`;

      if (!rowsByIndex.has(key)) {
        rowsByIndex.set(key, {
          pointLabel: baseLabel || series.name,
          averageLabel: series.name,
          pointColor: String(series.color ?? "#000000"),
          averageColor: String(series.color ?? "#000000"),
          avg: null,
          high: null,
          low: null,
          yAxisIndex,
        });
      }

      const row = rowsByIndex.get(key);
      if (!row) continue;

      const seriesColor = String(series.color ?? "#000000");
      row.yAxisIndex = yAxisIndex;

      if (series.type === "candlestick") {
        const point = tooltipPoint as unknown as { high?: number; low?: number };
        row.pointLabel = baseLabel || series.name;
        row.pointColor = seriesColor;
        row.high = toFiniteOrNull(point.high);
        row.low = toFiniteOrNull(point.low);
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

    return `<div style="min-width:230px;max-height:min(70vh,420px);overflow-y:auto;background:#fff;border:1px solid #d1d5db;border-radius:8px;box-shadow:0 6px 16px rgba(15,23,42,0.14);padding:8px 10px;font-size:11px;line-height:1.35">
      <div style="margin-bottom:6px;padding-bottom:6px;border-bottom:1px solid #e2e8f0;font-weight:700;color:#0f172a">${dateLabel}</div>
      <table style="border-collapse:collapse;width:100%">${rowsHtml}</table>
    </div>`;
  };
};

/**
 * Build PI tooltip formatter with the same visual direction as realtime chart.
 */
export const buildHistoryPiTooltipFormatter = ({
  unitsRef,
  period,
  locale,
}: {
  unitsRef: React.RefObject<string[]>;
  period: MGHistoryPeriodType;
  locale: string;
}): Highcharts.TooltipFormatterCallbackFunction => {
  return function historyPiTooltipFormatter() {
    if (!this.points || this.points.length === 0) return false;
    const units = unitsRef.current ?? [];

    const timestamp = Number(this.x ?? this.points[0]?.x ?? Date.now());
    const dateLabel = Highcharts.dateFormat(getTooltipDateFormat(period, locale), timestamp);

    const rowsHtml = this.points
      .filter((tooltipPoint) => tooltipPoint.series.type !== "flags")
      .map((tooltipPoint) => {
        const series = tooltipPoint.series;
        const yAxisIndex = Number(series.options.yAxis ?? 0);
        const unit = units[yAxisIndex] ?? "";
        const color = String(series.color ?? "#000000");
        const value = toFiniteOrNull(tooltipPoint.y);
        const displayValue = formatMetricWithUnit(value, unit);

        return `<tr>
          <td style="padding:3px 8px 3px 0;white-space:nowrap;color:#0f172a">
            <span style="display:inline-block;width:8px;height:8px;border-radius:9999px;background:${color};margin-right:6px;vertical-align:middle"></span>
            <span style="font-weight:600">${series.name}</span>
          </td>
          <td style="padding:3px 6px;text-align:right;white-space:nowrap;color:#334155;font-weight:500">${displayValue}</td>
        </tr>`;
      })
      .join("");

    if (!rowsHtml) return false;

    return `<div style="min-width:240px;max-height:min(70vh,420px);overflow-y:auto;background:#fff;border:1px solid #e2e8f0;border-radius:10px;box-shadow:0 12px 24px rgba(15,23,42,0.16);padding:8px 10px;font-size:11px;line-height:1.35">
      <div style="margin-bottom:6px;padding-bottom:6px;border-bottom:1px solid #e2e8f0;font-weight:700;color:#0f172a">${dateLabel}</div>
      <table style="border-collapse:collapse;width:100%">${rowsHtml}</table>
    </div>`;
  };
};

export const getXAxisLabelFormats = (
  period: MGHistoryPeriodType,
): Highcharts.AxisDateTimeLabelFormatsOptions => {
  if (period === MGHistoryPeriod.TIME) {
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

  if (period === MGHistoryPeriod.DAY) {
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

export const getZoomButtons = (): Highcharts.RangeSelectorButtonsOptions[] => [
  { type: MGHistoryZoom.ALL, text: "All" },
];
