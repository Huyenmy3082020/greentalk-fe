// ============================================================
// ZOOM OPTIONS TABLE
// Tương đương timeArr0/timeArr1/timeArr2 trong code gốc
//
// timeArr0 = [12h,   1day,  1week,  'minute','day',  'week',  720,1,1] // TIME
// timeArr1 = [1week, 1month,3months,'week',  'month','month', 1,  1,3] // DAY
// timeArr2 = [6month,1year, 3years, 'month', 'year', 'year',  6,  1,3] // MONTH
// ============================================================

import {
  MGRealTimePeriod,
  MGRealTimeZoom,
  type MGRealTimePeriodType,
  type MGRealTimeZoomOption,
} from "@/types";

type ZoomTableRow = [
  MGRealTimeZoomOption, // button left  (zoomLeft)
  MGRealTimeZoomOption, // button middle (zoomMiddle)
  MGRealTimeZoomOption, // button right  (zoomRight)
];

// Key của từng button — dùng để lưu cookie / restore state
// tương đương zoomLeft/zoomMiddle/zoomRight trong code gốc
const ZOOM_TABLE: Record<MGRealTimePeriodType, ZoomTableRow> = {
  [MGRealTimePeriod.TIME]: [
    { key: "12h", type: MGRealTimeZoom.MINUTE, count: 720, label: "" },
    { key: "1day", type: MGRealTimeZoom.DAY, count: 1, label: "" },
    { key: "1week", type: MGRealTimeZoom.WEEK, count: 1, label: "" },
  ],
  [MGRealTimePeriod.DAY]: [
    { key: "1week", type: MGRealTimeZoom.WEEK, count: 1, label: "" },
    { key: "1month", type: MGRealTimeZoom.MONTH, count: 1, label: "" },
    { key: "3months", type: MGRealTimeZoom.MONTH, count: 3, label: "" },
  ],
  [MGRealTimePeriod.MONTH]: [
    { key: "6months", type: MGRealTimeZoom.MONTH, count: 6, label: "" },
    { key: "1year", type: MGRealTimeZoom.YEAR, count: 1, label: "" },
    { key: "3years", type: MGRealTimeZoom.YEAR, count: 3, label: "" },
  ],
};

// ============================================================
// LABELS TYPE
// tương đương twelveHours/oneDay/.../threeYears trong code gốc
// ============================================================

export type RangeSelectorLabels = {
  twelveHours: string; // "12時間" / "12 Hours"
  oneDay: string; // "1日"
  oneWeek: string; // "1週間"
  oneMonth: string; // "1ヶ月"
  threeMonths: string; // "3ヶ月"
  halfYear: string; // "半年"
  oneYear: string; // "1年"
  threeYears: string; // "3年"
};

// Map label theo key
function getLabelByKey(key: string, labels: RangeSelectorLabels): string {
  const map: Record<string, string> = {
    "12h": labels.twelveHours,
    "1day": labels.oneDay,
    "1week": labels.oneWeek,
    "1month": labels.oneMonth,
    "3months": labels.threeMonths,
    "6months": labels.halfYear,
    "1year": labels.oneYear,
    "3years": labels.threeYears,
  };
  return map[key] ?? key;
}

// ============================================================
// buildRangeSelectorConfig
// Tương đương: _rangeSelector trong code gốc
// ============================================================

export function buildRangeSelectorConfig(
  period: MGRealTimePeriodType,
  labels: RangeSelectorLabels,
  selectedIndex: number = 0, // tương đương selected: 0 (mặc định zoom đầu tiên)
): Highcharts.RangeSelectorOptions {
  const [left, middle, right] = ZOOM_TABLE[period];

  return {
    buttons: [
      {
        type: left.type,
        count: left.count,
        text: getLabelByKey(left.key, labels),
      },
      {
        type: middle.type,
        count: middle.count,
        text: getLabelByKey(middle.key, labels),
      },
      {
        type: right.type,
        count: right.count,
        text: getLabelByKey(right.key, labels),
      },
    ],
    enabled: false,
    inputEnabled: false,
    selected: selectedIndex,
    buttonTheme: {
      fill: "#fff",
      stroke: "#e2e8f0",
      "stroke-width": 1,
      r: 6,
      style: { color: "var(--color-foreground)", fontSize: "12px" },
      states: {
        hover: {
          fill: "var(--color-primary)",
          stroke: "#cbd5e1",
          style: { color: "var(--color-white)" },
        },
        select: {
          fill: "var(--color-primary)",
          stroke: "#ccc",
          style: { color: "var(--color-white)" },
        },
      },
      width: 57,
      height: 28,
    },
    labelStyle: { color: "var(--color-foreground)", fontSize: "12px" },
    buttonSpacing: 3,
  };
}

// ============================================================
// getZoomOptions — lấy danh sách zoom options theo period
// Dùng cho UI render zoom buttons hoặc restore state từ cookie/store
// ============================================================

export function getZoomOptions(
  period: MGRealTimePeriodType,
  labels: RangeSelectorLabels,
): MGRealTimeZoomOption[] {
  return ZOOM_TABLE[period].map((opt) => ({
    ...opt,
    label: getLabelByKey(opt.key, labels),
  }));
}

// ============================================================
// getZoomIndexByKey — tìm index của zoom button theo key
// Dùng để restore selected index từ zoomKey trong store
// tương đương: $.cookie('zoomLeft/Middle/Right') trong code gốc
// ============================================================

export function getZoomIndexByKey(period: MGRealTimePeriodType, zoomKey: string): number {
  const options = ZOOM_TABLE[period];
  const index = options.findIndex((opt) => opt.key === zoomKey);
  return index !== -1 ? index : 0; // fallback về button đầu tiên
}
