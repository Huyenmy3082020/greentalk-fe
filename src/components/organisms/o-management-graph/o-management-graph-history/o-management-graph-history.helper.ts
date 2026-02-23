import {
  AI_Y_AXIS_OFFSET,
  OPPOSITE_ARR,
  PI_Y_AXIS_OFFSET,
} from "./o-management-graph-history.constant";

import type Highcharts from "highcharts/highstock";

import { DEMAND_POINT_AVG_COLORS, DEMAND_POINT_SELECTED_COLORS } from "@/lib/configs";
import { EMPTY_DATA } from "@/lib/constants";
import { formatDateTime } from "@/lib/helpers";
import {
  type DemandPointSelect,
  type MGAnalogRecord,
  type MGChartBuildOutput,
  type MGHistoryRequestBody,
  type MGHistoryRequestKey,
  type MGHistoryResponse,
  type MGPointProperty,
  type MGPulseRecord,
  type MGHistoryDisplayType,
  type MGPeriodType,
  MGHistoryDisplay,
  MGPeriod,
  type HistoryChartBuildInput,
  type MGHistoryChartLabels,
  type ManagementHistoryNormalizedData,
  type ClassAxis,
  MGHistoryZoom,
} from "@/types";

/**
 * Hàm dùng để lấy danh sách điểm yêu thích từ cấu hình điểm.
 * @param points - Danh sách điểm có thể chứa cờ yêu thích.
 * @returns Danh sách điểm đã được lọc theo cờ `isFavorite`.
 */
export const getFavoritePoints = (points?: DemandPointSelect[]) => {
  if (!points) return [];
  return points.filter((point) => point.isFavorite);
};

/**
 * Hàm dùng để chuyển đổi period UI sang displayType theo chuẩn API history.
 * @param period - Kiểu hiển thị hiện tại của màn hình (`time`, `day`, `month`).
 * @returns Giá trị `displayType` dạng số tương ứng (`0`, `1`, `2`).
 */
export const mapPeriodToHistoryDisplayType = (period: MGPeriodType): MGHistoryDisplayType => {
  if (period === MGPeriod.TIME) return MGHistoryDisplay.TIME;
  if (period === MGPeriod.DAY) return MGHistoryDisplay.DAY;
  return MGHistoryDisplay.MONTH;
};

/**
 * Hàm dùng để tạo request body cho API history từ điểm đã chọn.
 * @param period - Kiểu hiển thị hiện tại của màn hình.
 * @param points - Danh sách điểm đã chọn từ popup.
 * @returns Request body đúng schema API `get-management-history`.
 */
export const buildManagementHistoryParams = (
  period: MGPeriodType,
  points: DemandPointSelect[],
): MGHistoryRequestBody => {
  const keys = points?.map((point) => ({
    pointId: Number(point.pointId),
    date: normalizeRequestDate(point.date),
  }));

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
}: HistoryChartBuildInput): MGChartBuildOutput => {
  const normalized = normalizeHistoryResponse(payload, period);
  const requestDateMap = buildRequestDateMap(requestKeys);
  const pointColorMap = buildPointColorMap(requestKeys, [...DEMAND_POINT_AVG_COLORS]);
  const pointAvgColorMap = buildPointColorMap(requestKeys, [...DEMAND_POINT_SELECTED_COLORS]);

  const analogByPoint = groupRecordsByPoint(normalized.analogData);
  const pulseByPoint = groupRecordsByPoint(normalized.pulseData);

  const aiPointDates = normalized?.pointProperties
    ?.filter((point) => isAiPoint(point, labels))
    ?.map((point) => requestDateMap.get(point.pointId) ?? now);
  const piPointDates = normalized?.pointProperties
    ?.filter((point) => isPiPoint(point, labels))
    ?.map((point) => requestDateMap.get(point.pointId) ?? now);

  const aiAxis = buildClassAxis(period, aiPointDates, now);
  const piAxis = buildClassAxis(period, piPointDates, now);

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

  let piGraphIndex = 0;
  let piLeftOffset = 0;
  let piRightOffset = 0;

  const piUnitList: string[] = [];

  normalized.pointProperties.forEach((point) => {
    if (isAiPoint(point, labels)) {
      const pointRecords = analogByPoint.get(point.pointId) ?? [];
      const unit = analogUnitMap.get(point.pointId) ?? "";
      const graphColor = pointColorMap.get(point.pointId);
      const averageColor = pointAvgColorMap.get(point.pointId);
      const yAxisIndex = aiYAxis.length;

      aiUnits.push(unit);

      const axisStep = aiGraphIndex % 2 === 0 ? ++aiLeftOffset : ++aiRightOffset;
      aiYAxis.push({
        id: point.pointName,
        title: {
          rotation: 0,
          text: unit ? `(${unit})` : "",
          align: "low",
          offset: 0,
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
        showLastLabel: true,
        showFirstLabel: false,
      });

      const pointSeries = buildAnalogPointSeries(pointRecords, period, aiAxis);

      aiSeries.push({
        type: "candlestick",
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
        id: `history-ave-${point.pointId}`,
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
          onSeries: `history-ave-${point.pointId}`,
          shape: "squarepin",
          enableMouseTracking: false,
        });
      });

      aiGraphIndex++;
      return;
    }

    if (isPiPoint(point, labels)) {
      const pointRecords = pulseByPoint.get(point.pointId) ?? [];
      const unit = pulseUnitMap.get(point.pointId) ?? "";
      const graphColor = pointColorMap.get(point.pointId);
      const axisStep = piGraphIndex % 2 === 0 ? ++piLeftOffset : ++piRightOffset;

      piUnits.push(unit);

      piYAxis.push({
        gridLineWidth: 1,
        title: {
          rotation: 0,
          text: unit ? `(${unit})` : "",
          align: "low",
          offset: -15,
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

/**
 * Hàm dùng để convert response API history về format dữ liệu chart chuẩn nội bộ.
 * @param payload - Payload API gốc trả về từ backend.
 * @param period - Kiểu hiển thị hiện tại của màn hình.
 * @returns Dữ liệu đã chuẩn hoá gồm point properties, unit properties và record data.
 */
const normalizeHistoryResponse = (
  payload: MGHistoryResponse,
  period: MGPeriodType,
): ManagementHistoryNormalizedData => {
  const pointProperties = payload?.pointProperty?.map((point) => ({
    pointId: point.pointId,
    pointName: point.pointName,
    pointTypeAi: String(point.pointTypeAi ?? ""),
    pointTypePi: String(point.pointTypePi ?? ""),
  }));

  const analogPointProperties = payload?.analogPointProperty?.map((point) => ({
    pointId: point.pointId,
    unitName: point.unitName ?? "",
  }));

  const pulsePointProperties = payload?.pulsePointProperty?.map((point) => ({
    pointId: point.pointId,
    unitName: point.unitName ?? "",
  }));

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
 * @returns Danh sách analog record chuẩn nội bộ (`average`, `max`, `min`).
 */
const normalizeAnalogRecords = (
  payload: MGHistoryResponse,
  period: MGPeriodType,
): MGAnalogRecord[] => {
  if (period === MGPeriod.TIME) {
    return flattenRecords(payload?.analogDataHourly)?.map((record) => ({
      pointId: Number(record.pointId),
      dataDate: toIsoDateString(record.dataDate),
      average: Number(record.analogHourlyAverage ?? 0),
      max: Number(record.analogHourlyMax ?? 0),
      min: Number(record.analogHourlyMin ?? 0),
    }));
  }

  if (period === MGPeriod.DAY) {
    return flattenRecords(payload?.analogDataDaily)?.map((record) => ({
      pointId: Number(record.pointId),
      dataDate: toIsoDateString(record.dataDate),
      average: Number(record.analogDailyAverage ?? 0),
      max: Number(record.analogDailyMax ?? 0),
      min: Number(record.analogDailyMin ?? 0),
    }));
  }

  return flattenRecords(payload.analogDataMonthly)?.map((record) => ({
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
 * @returns Danh sách pulse record chuẩn nội bộ (`value`).
 */
const normalizePulseRecords = (
  payload: MGHistoryResponse,
  period: MGPeriodType,
): MGPulseRecord[] => {
  if (period === MGPeriod.TIME) {
    return flattenRecords(payload.pulseDataHourly)?.map((record) => ({
      pointId: Number(record.pointId),
      dataDate: toIsoDateString(record.dataDate),
      value: Number(record.pulseValueHour ?? 0),
    }));
  }

  if (period === MGPeriod.DAY) {
    return flattenRecords(payload.pulseDataDaily)?.map((record) => ({
      pointId: Number(record.pointId),
      dataDate: toIsoDateString(record.dataDate),
      value: Number(record.pulseValueDay ?? 0),
    }));
  }

  return flattenRecords(payload.pulseDataMonthly)?.map((record) => ({
    pointId: Number(record.pointId),
    dataDate: toIsoDateString(record.dataDate),
    value: Number(record.pulseValueMonth ?? 0),
  }));
};

/**
 * Hàm dùng để làm phẳng mảng records dạng `T[][]` từ API.
 * @param records - Mảng 2 chiều record trả về từ backend.
 * @returns Mảng 1 chiều record đã được flatten.
 */
const flattenRecords = <T>(records: T[][]) => {
  return records?.flatMap((row) => row ?? []);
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
 * Hàm dùng để gom record theo pointId.
 * @param records - Danh sách record đã chuẩn hoá.
 * @returns Map `pointId -> record[]`.
 */
const groupRecordsByPoint = <T extends { pointId: number }>(records: T[]) => {
  const result = new Map<number, T[]>();
  records?.forEach((record) => {
    const list = result.get(record?.pointId) ?? [];
    list.push(record);
    result.set(record.pointId, list);
  });
  return result;
};

/**
 * Hàm dùng để tạo map `pointId -> date` từ request keys.
 * @param keys - Danh sách key trong request body API history.
 * @returns Map ngày tham chiếu của từng point.
 */
const buildRequestDateMap = (keys: MGHistoryRequestKey[]) => {
  const map = new Map<number, Date>();

  keys.forEach((key) => {
    const parsed = new Date(key.date);
    if (!Number.isNaN(parsed.getTime())) {
      map.set(Number(key.pointId), parsed);
    }
  });

  return map;
};

/**
 * Hàm dùng để map màu series theo đúng thứ tự điểm trong request keys.
 * @param keys - Danh sách key request theo thứ tự điểm đã chọn trên màn hình.
 * @returns Map `pointId -> color` lấy từ danh sách màu config trong `color.ts`.
 */
const buildPointColorMap = (keys: MGHistoryRequestKey[], colors: string[]) => {
  const map = new Map<number, string>();

  keys.forEach((key, index) => {
    const pointId = Number(key.pointId);
    if (Number.isNaN(pointId) || map.has(pointId)) return;

    const color = colors[index % colors.length];
    map.set(pointId, color);
  });

  return map;
};

/**
 * Hàm dùng để xây dựng trục thời gian chuẩn theo logic compare.js cho từng class Ai/Pi.
 * @param period - Kiểu hiển thị hiện tại (`time`, `day`, `month`).
 * @param classDates - Danh sách ngày tham chiếu của các point cùng class.
 * @param now - Thời điểm hiện tại để xác định vùng quá khứ/tương lai.
 * @returns Trục timestamp chuẩn và hàm kiểm tra slot quá khứ.
 */
const buildClassAxis = (period: MGPeriodType, classDates: Date[], now: Date): ClassAxis => {
  const fallbackDate = classDates[0] ?? now;
  const baseDate = getAxisBaseDate(classDates, fallbackDate);

  if (period === MGPeriod.TIME) {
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
        const threshold =
          now.getMinutes() > 30
            ? new Date(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours(), 0, 0)
            : new Date(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours() - 1, 0, 0);

        return threshold.getTime() > timestamp;
      },
    };
  }

  if (period === MGPeriod.DAY) {
    const maxLastDay = classDates.reduce(
      (max, date) => {
        const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
        return Math.max(max, lastDay);
      },
      new Date(baseDate.getFullYear(), baseDate.getMonth() + 1, 0).getDate(),
    );

    const timestamps: number[] = [];
    for (let day = 1; day <= maxLastDay; day++) {
      timestamps.push(
        new Date(baseDate.getFullYear(), baseDate.getMonth(), day, 0, 0, 0).getTime(),
      );
    }

    return {
      timestamps,
      isPastSlot: (timestamp) => {
        const slotDate = new Date(timestamp);
        const baseMonthDate = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0);
        const slotMonthDate = new Date(slotDate.getFullYear(), slotDate.getMonth(), 1, 0, 0, 0);

        if (baseMonthDate.getTime() > slotMonthDate.getTime()) return true;
        if (baseMonthDate.getTime() < slotMonthDate.getTime()) return false;
        return slotDate.getDate() < now.getDate();
      },
    };
  }

  const timestamps: number[] = [];
  for (let month = 0; month <= 11; month++) {
    timestamps.push(new Date(baseDate.getFullYear(), month, 1, 0, 0, 0).getTime());
  }

  return {
    timestamps,
    isPastSlot: (timestamp) => {
      const slotDate = new Date(timestamp);
      const baseYearDate = new Date(now.getFullYear(), 0, 1, 0, 0, 0);
      const slotYearDate = new Date(slotDate.getFullYear(), 0, 1, 0, 0, 0);

      if (baseYearDate.getTime() > slotYearDate.getTime()) return true;
      if (baseYearDate.getTime() < slotYearDate.getTime()) return false;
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

  dates.forEach((date) => {
    const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
    if (lastDay > selectedLastDay) {
      selected = date;
      selectedLastDay = lastDay;
    }
  });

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
  records: MGAnalogRecord[],
  period: MGPeriodType,
  axis: ClassAxis,
) => {
  const slotMap = new Map<number, MGAnalogRecord>();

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
const buildPulsePointSeries = (records: MGPulseRecord[], period: MGPeriodType, axis: ClassAxis) => {
  const slotMap = new Map<number, MGPulseRecord>();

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
const getSlotIndex = (rawDate: string, period: MGPeriodType) => {
  const parsed = new Date(rawDate);
  if (Number.isNaN(parsed.getTime())) return -1;

  if (period === MGPeriod.TIME) return parsed.getHours();
  if (period === MGPeriod.DAY) return parsed.getDate() - 1;
  return parsed.getMonth();
};

/**
 * Hàm dùng để lấy min/max timestamp từ danh sách series Highcharts.
 * @param series - Danh sách series đã build cho chart.
 * @returns Khoảng thời gian min/max dùng để reset zoom.
 */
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
        return;
      }

      if (typeof point === "object" && point !== null) {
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

export const buildPointLabel = (point?: DemandPointSelect | null) => {
  if (!point) return EMPTY_DATA;
  const formattedDate = point.date ? formatDateTime(point.date, "DISPLAY") : "";
  if (formattedDate) return `${point.pointName}(${formattedDate})`;
  return point.pointName ?? EMPTY_DATA;
};

export const getTooltipDateFormat = (period: MGPeriodType): string => {
  if (period === MGPeriod.TIME) return "%Y-%m-%d %H:%M";
  if (period === MGPeriod.DAY) return "%Y-%m-%d";
  return "%Y-%m";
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

export const getZoomButtons = (): Highcharts.RangeSelectorButtonsOptions[] => [
  { type: MGHistoryZoom.ALL, text: "All" },
];
