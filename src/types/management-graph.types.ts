/**
 * Management Graph Type Common
 */
export const MGPeriod = {
  TIME: "time",
  DAY: "day",
  MONTH: "month",
} as const;
export type MGPeriodType = (typeof MGPeriod)[keyof typeof MGPeriod];

export const MGSyncMode = {
  SYNC: "sync",
  UNSYNC: "unsync",
} as const;
export type MGSyncModeType = (typeof MGSyncMode)[keyof typeof MGSyncMode];

export type MGPointProperty = {
  pointTypeAi?: string;
  pointTypePi?: string;
  pointName: string;
  pointId: number;
};

export type MGAnalogPointProperty = {
  pointId: number;
  unitName: string;
};

export type MGPulsePointProperty = {
  pointId: number;
  unitName: string;
};

export type MGAnalogRecord = {
  pointId: number;
  dataDate: string;
  average: number;
  max: number;
  min: number;
};

export type MGPulseRecord = {
  pointId: number;
  dataDate: string;
  value: number;
};

export type MGChartBuildInput = {
  period: MGPeriodType;
  pointProperties: MGPointProperty[];
  analogPointProperties: MGAnalogPointProperty[];
  pulsePointProperties: MGPulsePointProperty[];
  analogData: MGAnalogRecord[];
  pulseData: MGPulseRecord[];
  graphColors: string[];
  averageColors: string[];
  timingHourly: number;
  viewTypeTimeDays: number;
  viewTypeDaysMonths: number;
  viewTypeMonthYears: number;
  yGroup: boolean;
  zeroFlag: boolean;
  manualScale: number;
  labels: {
    average: string;
    lostData: string;
    pointClassAi: string;
    pointClassPi: string;
  };
  now?: Date;
};

export type MGChartBuildOutput = {
  ai: {
    series: Highcharts.SeriesOptionsType[];
    yAxis: Highcharts.YAxisOptions[];
    units: string[];
  };
  pi: {
    series: Highcharts.SeriesOptionsType[];
    yAxis: Highcharts.YAxisOptions[];
    units: string[];
  };
  range: {
    min?: number;
    max?: number;
  };
  hasAi: boolean;
  hasPi: boolean;
};

/**
 * Management Graph Real Time Type
 */
export const MGRealTimeView = {
  POINT: "point",
  GROUP: "group",
} as const;
export type MGRealTimeViewType = (typeof MGRealTimeView)[keyof typeof MGRealTimeView];

export const MGRealTimeZoom = {
  MINUTE: "minute",
  DAY: "day",
  WEEK: "week",
  MONTH: "month",
  YEAR: "year",
} as const;
export type MGRealTimeZoomType = (typeof MGRealTimeZoom)[keyof typeof MGRealTimeZoom];

export type MGRealTimeZoomOption = {
  key: string;
  label: string;
  type: MGRealTimeZoomType;
  count: number;
};

export const MGRealTimeScaleMode = {
  AUTO: "auto",
  MANUAL: "manual",
} as const;

export type MGRealTimeScaleModeType =
  (typeof MGRealTimeScaleMode)[keyof typeof MGRealTimeScaleMode];

export const MGRealTimeTickMode = {
  POINT: "point",
  UNIT: "unit",
} as const;
export type MGRealTimeTickModeType = (typeof MGRealTimeTickMode)[keyof typeof MGRealTimeTickMode];

export const MGRealTimeRangeStep = {
  HOUR: "hour",
  DAY: "day",
  MONTH: "month",
} as const;
export type MGRealTimeRangeStepType =
  (typeof MGRealTimeRangeStep)[keyof typeof MGRealTimeRangeStep];

export type MGRealTimeRange = {
  oldestDate: Date;
  newestDate: Date;
  limitDate?: Date;
  defaultBaseDate: Date;
  step: MGRealTimeRangeStepType;
  stepMs: number;
};

export type MGRealTimeStoreState = {
  view: MGRealTimeViewType;
  period: MGPeriodType;
  groupId?: string;
  syncMode: MGSyncModeType;
  scaleMode: MGRealTimeScaleModeType;
  tickMode: MGRealTimeTickModeType;
  zoomKey: string;
};

export type MGRealTimeStoreActions = {
  setView: (view: MGRealTimeViewType) => void;
  setPeriod: (period: MGPeriodType) => void;
  setGroupId: (groupId?: string) => void;
  setSyncMode: (syncMode: MGSyncModeType) => void;
  setScaleMode: (scaleMode: MGRealTimeScaleModeType) => void;
  setTickMode: (tickMode: MGRealTimeTickModeType) => void;
  setZoomKey: (zoomKey: string) => void;
  clearMGRealTimeStorage: () => void;
};

export type MGRealTimeStore = MGRealTimeStoreState & MGRealTimeStoreActions;

export type MGRealtimeDataPayload = {
  pointProperties: MGPointProperty[];
  analogPointProperties: MGAnalogPointProperty[];
  pulsePointProperties: MGPulsePointProperty[];
  analogData: MGAnalogRecord[];
  pulseData: MGPulseRecord[];
  timingHourly: number;
  viewTypeTimeDays: number;
  viewTypeDaysMonths: number;
  viewTypeMonthYears: number;
  manualScale: number;
  graphColors: string[];
  averageColors: string[];
};

/**
 * Management Graph History Type
 */
export const MGHistoryZoom = {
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
