export interface OfficialDemandStatus {
  caution: number;
  message: string;
  background: string;
  backgroundMessage: string;
  border: string;
  color: string;
}

export interface AnticipationData {
  pointId: number;
  pointName: string;

  nameAnticipation: string;

  arrayValueAnticipation: number[];
  arrayXAxisAnticipation: string[];

  anticipationFrom: string; // "18:30"
  anticipationTo: string; // "19:00"

  anticipationValue: string; // "―kW"
  desiredValue: string; // "700.0kW"
  piValue: string; // "99999.9kW"
  aiValue: string; // "－"

  Interval: string; // "1800kW"
  rate: string; // "0.0"

  ngReason: string; // "success"

  curYear: string; // "2026"
  curMonth: string; // "01"
  curDay: string; // "28"
  curHour: string; // "18"
  curMinute: string; // "56"
}

export interface ActualData {
  pointId: number;
  pointName: string;
  nameActual: string;
  unitActual: string;

  actualSelectedDate1: string;
  actualSelectedDate2?: string;
  actualSelectedDate3?: string;
  actualSelectedDate4?: string;
  actualSelectedDate5?: string;
  actualDate: string;

  actualCount: number;
  ngReason: string;

  arrayValueActual0: Array<number>;
  arrayValueActual1?: Array<number>;
  arrayValueActual2?: Array<number>;
  arrayValueActual3?: Array<number>;
  arrayValueActual4?: Array<number>;
  arrayValueActual5?: Array<number>;
  arrayDesiredValueActual: Array<number>;

  arrayActualHH: string[];
}

export interface LegendVisibility {
  [seriesIndex: number]: boolean;
}

export interface ActualChartSeries {
  index: number;
  type: "bar" | "line";
  name: string;
  color: string;
  data: number[];
  visible: boolean;
  marker?: {
    symbol?: string;
    fillColor?: string;
    lineWidth?: number;
    lineColor?: string;
    height?: number;
    width?: number;
    radius?: number;
  };
}

export const CHART_COLORS = {
  // Actual Chart Colors
  actualToday: "#1f77b4", // Blue - Hôm nay
  actualTarget: "#e377c2", // Pink - Mục tiêu
  actualCompare1: "#ff7f0e", // Orange
  actualCompare2: "#2ca02c", // Green
  actualCompare3: "#d62728", // Red
  actualCompare4: "#9467bd", // Purple
  actualCompare5: "#8c564b", // Brown
} as const;

export interface PowerUsageData {
  pointName: string;
  unit: string;
  hourlyData: PowerUsageHourly[];
}

export interface PowerUsageHourly {
  label: string; // e.g., "12-18 00時"
  value: number; // power usage value
  timestamp: Date;
}

export interface ElectricData {
  pointName: string;
  unit: string;
  data: ElectricSeries[];
}

export interface ElectricSeries {
  name: string;
  data: number[];
  color: string;
}

export const OfficialDemandChartColor = {
  graph1: "#1f77b4",
  graph2: "#ff7f0e",
  graph3: "#2ca02c",
  graph4: "#d62728",
  graph5: "#9467bd",
  graph6: "#8c564b",
  graph7: "#e377c2",
  // Actual Color
  actualToday: "var(--color-blue-500)",
  actualTarget: "#e377c2",
  actualCompare1: "#ff7f0e",
  actualCompare2: "#2ca02c",
  actualCompare3: "#d62728",
  actualCompare4: "#9467bd",
  actualCompare5: "#8c564b",
  // Aticipantion Color
  percent74: "var(--color-blue-200)",
  percent84: "var(--color-alarm-1)",
  percent89: "var(--color-alarm-2)",
  percent94: "var(--color-alarm-3)",
  percent95: "var(--color-alarm-4)",
};

export const ActualSeriesOrder = {
  today: 0,
  target: 1,
  compare_1: 2,
  compare_2: 3,
  compare_3: 4,
  compare_4: 5,
  compare_5: 6,
} as const;

export type ActualSeriesOrderType = typeof ActualSeriesOrder;
export type OfficialDemandChartColorsType = typeof OfficialDemandChartColor;
