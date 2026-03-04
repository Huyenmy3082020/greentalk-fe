import type { DemandPointSelect } from "./point-select.types";
import type { REALTIME_ZOOM_APPLY_TRIGGER } from "@/components/organisms/o-management-realtime/o-management-realtime.constant";

export const MGRealTimePeriod = {
  TIME: "time",
  DAY: "day",
  MONTH: "month",
} as const;
export type MGRealTimePeriodType = (typeof MGRealTimePeriod)[keyof typeof MGRealTimePeriod];

export const MGRealTimeSyncMode = {
  SYNC: "sync",
  UNSYNC: "unsync",
} as const;
export type MGRealTimeSyncModeType = (typeof MGRealTimeSyncMode)[keyof typeof MGRealTimeSyncMode];

export const MGRealTimeChart = {
  AI: "ai",
  PI: "pi",
};
export type MGRealTimeChartType = (typeof MGRealTimeChart)[keyof typeof MGRealTimeChart];

export type MGRealTimePointProperty = {
  pointTypeAi?: string;
  pointTypePi?: string;
  pointName: string;
  pointId: number;
};

export type MGRealTimeGroupInfo = {
  groupName: string;
  groupId: number;
};

export type MGRealTimeFillEmpty = {
  emptyPoints: { ts: number; isLost: boolean }[];
};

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
  period: MGRealTimePeriodType;
  groupId?: string;
  syncMode: MGRealTimeSyncModeType;
  scaleMode: MGRealTimeScaleModeType;
  tickMode: MGRealTimeTickModeType;
  zoomKey: string;
  currentPoints: DemandPointSelect[];
};

export type MGRealTimeStoreActions = {
  setView: (view: MGRealTimeViewType) => void;
  setPeriod: (period: MGRealTimePeriodType) => void;
  setGroupId: (groupId?: string) => void;
  setSyncMode: (syncMode: MGRealTimeSyncModeType) => void;
  setScaleMode: (scaleMode: MGRealTimeScaleModeType) => void;
  setTickMode: (tickMode: MGRealTimeTickModeType) => void;
  setZoomKey: (zoomKey: string) => void;
  clearMGRealTimeStorage: () => void;
  setCurrentPoints: (currentPoints: DemandPointSelect[]) => void;
};

export type MGRealTimeStore = MGRealTimeStoreState & MGRealTimeStoreActions;

export type MGRealtimeDataPayload = {
  pointProperties: MGRealTimePointProperty[];
  analogPointProperties: MGRealtimeAnalogPointProperty[];
  pulsePointProperties: MGRealtimePulsePointProperty[];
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
  pointIds?: number[];
  timeType: MGRealTimeDisplayType;
  groupId?: number;
  dateFrom?: string;
  dateTo?: string;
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
  unitName?: string;
};

export type MGRealtimeAnalogPointProperty = {
  pointId: number;
  pointSignificantDigits?: string;
  unitId?: number;
  unitName: string;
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

export type MGRealtimeAnalogHourly = {
  pointId: number;
  dataDate: string;
  lastUpdate?: number;
  analog0minuteValue?: number;
  analogHourlyAverage?: number;
  analogHourlyMax?: number;
  analogHourlyMin?: number;
  analogMeasurementCount?: number;
};

export type MGRealtimeAnalogDaily = {
  pointId: number;
  dataDate: string;
  lastUpdate?: number;
  analogDailyAverage?: number;
  analogDailyMax?: number;
  analogDailyMin?: number;
  analogMeasurementCount?: number;
};

export type MGRealtimeAnalogMonthly = {
  pointId: number;
  dataDate: string;
  lastUpdate?: number;
  analogMonthlyAverage?: number;
  analogMonthlyMax?: number;
  analogMonthlyMin?: number;
  analogMeasurementCount?: number;
};

export type MGRealtimePulseHourly = {
  pointId: number;
  dataDate: string;
  lastUpdate?: number;
  pulseValueHour?: number;
};

export type MGRealtimePulseDaily = {
  pointId: number;
  dataDate: string;
  lastUpdate?: number;
  pulseValueDay?: number;
};

export type MGRealtimePulseMonthly = {
  pointId: number;
  dataDate: string;
  lastUpdate?: number;
  pulseValueMonth?: number;
};

// Backward-compatible aliases for realtime helper naming.
export type MGRealtimeAnalogHourlyRecord = MGRealtimeAnalogHourly;
export type MGRealtimeAnalogDailyRecord = MGRealtimeAnalogDaily;
export type MGRealtimeAnalogMonthlyRecord = MGRealtimeAnalogMonthly;
export type MGRealtimePulseHourlyRecord = MGRealtimePulseHourly;
export type MGRealtimePulseDailyRecord = MGRealtimePulseDaily;
export type MGRealtimePulseMonthlyRecord = MGRealtimePulseMonthly;

export type MGRealtimeGraphInfoResponse = {
  pointProperties: MGRealtimePointProperty[];
  analogPointProperty: MGRealtimeAnalogPointProperty[];
  pulsePointProperty: MGRealtimePulsePointProperty[];
  analogDataHourly: MGRealtimeAnalogHourly[][];
  analogDataDaily: MGRealtimeAnalogDaily[][];
  analogDataMonthly: MGRealtimeAnalogMonthly[][];
  pulseDataHourly: MGRealtimePulseHourly[][];
  pulseDataDaily: MGRealtimePulseDaily[][];
  pulseDataMonthly: MGRealtimePulseMonthly[][];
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
  timingHourly?: number;
  viewTypeTimeDays?: number;
  viewTypeDaysMonths?: number;
  viewTypeMonthYears?: number;
  manualScale?: number;
  graphColors?: string[];
  averageColors?: string[];
  interval?: number;
};

export type YAxisConfigResult = {
  /** Danh sách cấu hình trục Y cho Highcharts */
  yAxisOptions: Highcharts.YAxisOptions[];
  /** Danh sách đơn vị theo index point — dùng cho adjustYOffset */
  units: string[];
  /**
   * Map từ index point → index trục Y thực tế trong yAxisOptions
   * Dùng cho buildSeriesConfig để biết series gắn vào trục nào
   * Tương đương yAxisNo trong code gốc
   */
  yAxisIndexMap: number[];
};

export type MGRealTimeAnalogRecord = {
  pointId: number;
  dataDate: string;
  average: number;
  max: number;
  min: number;
};

export type MGRealTimePulseRecord = {
  pointId: number;
  dataDate: string;
  value: number;
};

export type MGChartBuildInput = {
  period: MGRealTimePeriodType;
  pointProperties: MGRealTimePointProperty[];
  analogPointProperties: MGRealtimeAnalogPointProperty[];
  pulsePointProperties: MGRealtimePulsePointProperty[];
  graphColors: string[];
  averageColors: string[];
  tickMode: MGRealTimeTickModeType;
  scaleMode: MGRealTimeScaleModeType;
  manualScale: number;
  labels: {
    average: string;
    lostData: string;
    pointClassAi: string;
    pointClassPi: string;
  };
  zeroFlag?: boolean;
  yGroup?: boolean;
  analogData?: MGRealTimeAnalogRecord[];
  pulseData?: MGRealTimePulseRecord[];
};

export type AiSeriesConfigResult = {
  series: Highcharts.SeriesOptionsType[];
  yAxisResult: YAxisConfigResult;
};

export type PiSeriesConfigResult = {
  series: Highcharts.SeriesOptionsType[];
  yAxisResult: YAxisConfigResult;
};

export type AdjustYOffsetResult = {
  /**
   * Danh sách offset mới theo index point
   * offset = 0  → trục ẩn
   * offset > 0  → trục hiện, giá trị = vị trí tính từ plot area
   */
  offsets: number[];
  /**
   * Danh sách title mới theo index point
   * "" khi offset = 0, "(unit)" khi offset > 0
   */
  titles: string[];
};

export type MGRealTimeChartOutput = {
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
  xRange: {
    min: number;
    max: number;
  };
  hasAi: boolean;
  hasPi: boolean;
};

export type MGRealTimeOHLCPoint = [number, number, number, number, number];

export type MGRealTimeLinePoint = [number, number];

export type MGRealTimeAiSeriesResult = {
  candlestick: MGRealTimeOHLCPoint[];
  average: MGRealTimeLinePoint[];
  lostTimestamps: number[];
};

export type MGRealTimePiSeriesResult = {
  column: MGRealTimeLinePoint[];
  lostTimestamps: number[];
};

export type MGRealTimeZoomTrigger =
  (typeof REALTIME_ZOOM_APPLY_TRIGGER)[keyof typeof REALTIME_ZOOM_APPLY_TRIGGER];

export type MGRealTimePendingZoomApply = {
  zoomKey: string;
  trigger: MGRealTimeZoomTrigger;
};

export type PendingZoomApplyState = Partial<
  Record<MGRealTimeChartType, MGRealTimePendingZoomApply>
>;

export type MGRealTimeVisibleAxisRange = {
  min: number;
  max: number;
};
