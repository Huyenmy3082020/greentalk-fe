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

export const MGChart = {
  AI: "ai",
  PI: "pi",
};
export type MGChartType = (typeof MGChart)[keyof typeof MGChart];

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

export const MGRealTimeDisplay = {
  TIME: 0,
  DAY: 1,
  MONTH: 2,
} as const;

export type MGRealTimeDisplayType = (typeof MGRealTimeDisplay)[keyof typeof MGRealTimeDisplay];

export type MGRealtimeGraphInfoQueryParams = {
  pointIds: number[];
  dateFrom: string;
  dateTo: string;
  timeType: MGRealTimeDisplayType;
  groupId?: string;
};

export type MGRealtimePointProperty = {
  pointId: number;
  pointTypeDi1?: string;
  pointTypeDi2?: string;
  pointTypeIdi1?: string;
  pointTypeIdi2?: string;
  pointTypeIdi3?: string;
  pointTypeDo?: string;
  pointTypeAi?: string;
  pointTypeAo?: string;
  pointTypeAiEnum?: string;
  pointTypeAoEnum?: string;
  pointTypePi?: string;
  pointName: string;
  pointDummy?: string;
  dataTypeNumber?: number;
  registTime?: string;
  updateTime?: string;
};

export type MGRealtimeAnalogPointProperty = {
  pointId: number;
  pointSignificantDigits?: string;
  unitId?: number;
  unitName?: string;
  roundingId?: number;
  dataRequestInterval?: number;
  dataCalculationInterval?: number;
  startingTime?: number;
  registTime?: string;
  updateTime?: string;
};

export type MGRealtimePulsePointProperty = {
  pointId: number;
  unitId?: number;
  unitName?: string;
  pulseValueMax?: number;
  pointSignificantDigits?: string;
  roundingId?: number;
  dataRequestInterval?: number;
  dataCalculationInterval?: number;
  startingTime?: number;
  registTime?: string;
  updateTime?: string;
};

export type MGRealtimeAnalogHourlyRecord = {
  pointId: number;
  dataDate: string;
  lastUpdate?: number;
  analog0minuteValue?: number;
  analogHourlyAverage?: number;
  analogHourlyMax?: number;
  analogHourlyMin?: number;
  analogMeasurementCount?: number;
};

export type MGRealtimeAnalogDailyRecord = {
  pointId: number;
  dataDate: string;
  lastUpdate?: number;
  analogDailyAverage?: number;
  analogDailyMax?: number;
  analogDailyMin?: number;
  analogMeasurementCount?: number;
};

export type MGRealtimeAnalogMonthlyRecord = {
  pointId: number;
  dataDate: string;
  lastUpdate?: number;
  analogMonthlyAverage?: number;
  analogMonthlyMax?: number;
  analogMonthlyMin?: number;
  analogMeasurementCount?: number;
};

export type MGRealtimePulseHourlyRecord = {
  pointId: number;
  dataDate: string;
  lastUpdate?: number;
  pulseValueHour?: number;
};

export type MGRealtimePulseDailyRecord = {
  pointId: number;
  dataDate: string;
  lastUpdate?: number;
  pulseValueDay?: number;
};

export type MGRealtimePulseMonthlyRecord = {
  pointId: number;
  dataDate: string;
  lastUpdate?: number;
  pulseValueMonth?: number;
};

export type MGRealtimeGraphInfoResponse = {
  pointProperties: MGRealtimePointProperty[];
  analogPointProperty: MGRealtimeAnalogPointProperty[];
  pulsePointProperty: MGRealtimePulsePointProperty[];
  analogDataHourly: MGRealtimeAnalogHourlyRecord[][];
  analogDataDaily: MGRealtimeAnalogDailyRecord[][];
  analogDataMonthly: MGRealtimeAnalogMonthlyRecord[][];
  pulseDataHourly: MGRealtimePulseHourlyRecord[][];
  pulseDataDaily: MGRealtimePulseDailyRecord[][];
  pulseDataMonthly: MGRealtimePulseMonthlyRecord[][];
  lastUpdate?: string;
  dateYear?: number;
  dateMonth?: number;
  dateDay?: number;
  dateHour?: number;
  dateMinutes?: number;
  pointId?: number;
  analog0minuteValue?: number;
  analogHourlyAverage?: number;
  analogHourlyMax?: number;
  analogHourlyMin?: number;
  analogMeasurementCount?: number;
  viewSelect?: string;
  groupSelect?: string;
};

export type ManagementRealtimeNormalizedData = {
  pointProperties: MGPointProperty[];
  analogPointProperties: MGAnalogPointProperty[];
  pulsePointProperties: MGPulsePointProperty[];
  analogData: MGAnalogRecord[];
  pulseData: MGPulseRecord[];
};
