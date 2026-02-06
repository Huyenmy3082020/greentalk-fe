export interface ODStatus {
  caution: number;
  message: string;
  background: string;
  backgroundMessage: string;
  border: string;
  color: string;
  title: string;
}

export type CautionLevel = 0 | 1 | 2 | 3 | 4 | 5 | 7 | 10;

export type ODBaseData = {
  caution: CautionLevel;
};

export interface ODAnticipationData {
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
  rate: string;
  curDate: string;
}

export interface ODActualData {
  pointId: number;
  pointName: string;
  nameActual: string;
  unitActual: string;

  actualDate: string;
  actualCount: number;

  arrayDesiredValueActual: Array<number>;
  arrayActualHH: string[];

  arrayValueActual0: Array<number>;
  arrayValueActual1?: Array<number>;
  arrayValueActual2?: Array<number>;
  arrayValueActual3?: Array<number>;
  arrayValueActual4?: Array<number>;
  arrayValueActual5?: Array<number>;

  actualSelectedDate1: string;
  actualSelectedDate2?: string;
  actualSelectedDate3?: string;
  actualSelectedDate4?: string;
  actualSelectedDate5?: string;
}

export interface ODActualLegendVisibility {
  [seriesIndex: number]: boolean;
}

export interface ODActualChartSeries {
  id: number;
  type: "bar" | "line" | "column";
  name: string;
  color: string;
  data: number[];
  visible?: boolean;
  marker?: {
    symbol?: string;
    fillColor?: string;
    lineWidth?: number;
    lineColor?: string;
    height?: number;
    width?: number;
    radius?: number;
    enabled?: boolean;
  };
}
export interface ODPowerData {
  pointId: number;
  pointName: string;
  arrayPulseDataHourly: Array<{
    pointId: number;
    pulseValueHour: number;
  }>;
  arrayPulseDataHourlyDataDate: string[];
  compensationData: number[];
  unitElectric: string;
  ngReason: string;
}

export interface ODPowerDataPoint {
  timestamp: number; // Milliseconds
  value: number;
}

export interface ODProcessedPowerData {
  dataPoints: ODPowerDataPoint[];
  lostTimestamps: number[];
}

export interface ElectricSeries {
  name: string;
  data: number[];
  color: string;
}

export const ODChartColor = {
  graph1: "#1f77b4",
  graph2: "#ff7f0e",
  graph3: "#2ca02c",
  graph4: "#d62728",
  graph5: "#9467bd",
  graph6: "#8c564b",
  graph7: "#e377c2",
  color1: "#7CB5EC",
  color2: "#90CAF9",
  color3: "#64B5F6",
  color4: "#42A5F5",
  color5: "#2196F3",
  color6: "#1E88E5",
  color7: "#1976D2",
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

export const ODActualSeriesOrder = {
  today: 0,
  target: 1,
  compare_1: 2,
  compare_2: 3,
  compare_3: 4,
  compare_4: 5,
  compare_5: 6,
} as const;

export type ODActualSeriesOrderType = typeof ODActualSeriesOrder;
export type ODChartColorsType = typeof ODChartColor;

export type ODPathParams = {
  pointId?: number;
};

export type ODActualRequestBody = {
  dates: string[];
};
