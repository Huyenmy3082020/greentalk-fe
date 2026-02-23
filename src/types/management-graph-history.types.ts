import type {
  MGAnalogRecord,
  MGPeriodType,
  MGPointProperty,
  MGPulseRecord,
  MGSyncModeType,
} from "./management-graph.types";

export const MGHistoryZoom = {
  NONE: "none",
  ALL: "all",
} as const;

export type MGHistoryZoomType = (typeof MGHistoryZoom)[keyof typeof MGHistoryZoom];

export const MGHistoryRange = {
  OPERATING: "operating",
  STOPPED: "stopped",
} as const;

export type MGHistoryRangeType = (typeof MGHistoryRange)[keyof typeof MGHistoryRange];

export type MGHistoryStoreState = {
  period: MGPeriodType;
  zoomKey: MGHistoryZoomType;
  syncMode: MGSyncModeType;
};

export type MGHistoryStoreActions = {
  setPeriod: (period: MGPeriodType) => void;
  setZoomKey: (zoomKey: MGHistoryZoomType) => void;
  setSyncMode: (syncMode: MGSyncModeType) => void;
  clearMGHistoryStorage: () => void;
};

export type MGHistoryStore = MGHistoryStoreState & MGHistoryStoreActions;

export const MGHistoryDisplay = {
  TIME: 0,
  DAY: 1,
  MONTH: 2,
} as const;

export type MGHistoryDisplayType = (typeof MGHistoryDisplay)[keyof typeof MGHistoryDisplay];

export type MGHistoryRequestKey = {
  pointId: number;
  date: string;
};

export type MGHistoryRequestBody = {
  displayType: MGHistoryDisplayType;
  keys: MGHistoryRequestKey[];
};

export type MGHistoryPointProperty = {
  pointId: number;
  pointTypeAi?: string;
  pointTypePi?: string;
  pointName: string;
};

export type MGHistoryAnalogPointProperty = {
  pointId: number;
  unitName: string;
};

export type MGHistoryPulsePointProperty = {
  pointId: number;
  unitName: string;
};

export type MGHistoryAnalogHourlyRecord = {
  pointId: number;
  dataDate: string;
  analogHourlyAverage: number;
  analogHourlyMax: number;
  analogHourlyMin: number;
};

export type MGHistoryAnalogDailyRecord = {
  pointId: number;
  dataDate: string;
  analogDailyAverage: number;
  analogDailyMax: number;
  analogDailyMin: number;
};

export type MGHistoryAnalogMonthlyRecord = {
  pointId: number;
  dataDate: string;
  analogMonthlyAverage: number;
  analogMonthlyMax: number;
  analogMonthlyMin: number;
};

export type MGHistoryPulseHourlyRecord = {
  pointId: number;
  dataDate: string;
  pulseValueHour: number;
};

export type MGHistoryPulseDailyRecord = {
  pointId: number;
  dataDate: string;
  pulseValueDay: number;
};

export type MGHistoryPulseMonthlyRecord = {
  pointId: number;
  dataDate: string;
  pulseValueMonth: number;
};

export type MGHistoryResponse = {
  pointProperty: MGHistoryPointProperty[];
  analogPointProperty: MGHistoryAnalogPointProperty[];
  pulsePointProperty: MGHistoryPulsePointProperty[];
  analogDataHourly: MGHistoryAnalogHourlyRecord[][];
  analogDataDaily: MGHistoryAnalogDailyRecord[][];
  analogDataMonthly: MGHistoryAnalogMonthlyRecord[][];
  pulseDataHourly: MGHistoryPulseHourlyRecord[][];
  pulseDataDaily: MGHistoryPulseDailyRecord[][];
  pulseDataMonthly: MGHistoryPulseMonthlyRecord[][];
};

export type MGHistoryChartLabels = {
  average: string;
  lostData: string;
  pointClassAi: string;
  pointClassPi: string;
};

export type ManagementHistoryNormalizedData = {
  pointProperties: MGPointProperty[];
  analogPointProperties: Array<{ pointId: number; unitName: string }>;
  pulsePointProperties: Array<{ pointId: number; unitName: string }>;
  analogData: MGAnalogRecord[];
  pulseData: MGPulseRecord[];
};

export type ClassAxis = {
  timestamps: number[];
  isPastSlot: (timestamp: number) => boolean;
};

export type HistoryChartBuildInput = {
  period: MGPeriodType;
  labels: MGHistoryChartLabels;
  payload: MGHistoryResponse;
  requestKeys: MGHistoryRequestKey[];
  now?: Date;
};
