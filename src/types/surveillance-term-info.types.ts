import type { SurveillanceTermBasicFormData } from "@/components/organisms/o-surveillance-term-info/o-surveillance-term-basic-schema";

export const SurveillanceTermType = {
  DEMAND: 1,
  SCHEDULE_CYCLE: 2,
  LIMIT: 3,
} as const;
export type SurveillanceTermTypeType =
  (typeof SurveillanceTermType)[keyof typeof SurveillanceTermType];

export const ScheduleCycle = {
  CYCLE: "0",
  SCHEDULE: "1",
} as const;
export type ScheduleCycleType = (typeof ScheduleCycle)[keyof typeof ScheduleCycle];

export const SurveillanceTermPeriod = {
  NORMAL: "1",
  SPECIAL: "2",
};
export type SurveillanceTermPeriodType =
  (typeof SurveillanceTermPeriod)[keyof typeof SurveillanceTermPeriod];

export interface SurveillanceTermUnit {
  unitId: number;
  unitName: string;
}

export interface SurveillanceTermPointInfo {
  pointId: number;
  pointName: string;
  demandFlag: boolean; // thay đổi: string | null → boolean
  pointSignalType: number; // thay đổi: string | null → number
}

export const SurveillanceTermAverage = {
  WEIGHTED: "1",
  SIMPLE: "2",
};

export type SurveillanceTermAverageType =
  (typeof SurveillanceTermAverage)[keyof typeof SurveillanceTermAverage];

export interface SurveillanceTermDemandAverage {
  averageCalculationId: SurveillanceTermAverageType;
  target: string;
  averageCalculationName: string;
}
export interface MonitoringPeriod {
  periodId: string;
  startDate: string;
  endDate: string;
  type: SurveillanceTermPeriodType;
  workSchedule: Record<string, string>;
  unworkSchedule: Record<string, string>;
  workDayOfWeek: string[];
  holiday: number;
  settingValue: string;
  controlValue: string;
}

export type SurveillanceTermDetail = {
  pointId: number;
  pointName: string;
  pointTypeName: string;

  surveillanceType: SurveillanceTermTypeType;

  periodGroupId: string;
  periodGroupName: string;
  periodId: string;

  year: string;
  minYear: string;
  maxYear: string;

  dispPeriodGroupName: string;
  dispScheduleCycleType: string;
  dispTypeLock: string | null; // null = unLock, string = Lock

  // ── Demand ──
  cycle: string;
  maskTime: string;
  demandUnitId: string;
  demandAiId: string;
  averageCalculationId: string;
  dispCycleTime: string;
  dispMaskTime: string;
  dispDemandUnitName: string;
  dispDemandAiName: string;
  dispAverageCalculationName: string;

  // ── Schedule/Cycle ──
  scheduleCycleType?: ScheduleCycleType | null;

  // ── Monitoring ──
  periodSurveillanceType: string; // "1"=通常, "2"=特殊
  startMM: string;
  startDD: string;
  endMM: string;
  endDD: string;
  updateYear: string;
  schedulePeriod: string;

  unitBeanList: SurveillanceTermUnit[];
  pointInfoBeanList: SurveillanceTermPointInfo[];
  cycleList: string[];
  maskList: string[];
  surveillanceTypeList: string[];
  demandAverageBeanList: SurveillanceTermDemandAverage[];
  surveillanceList: MonitoringPeriod[];
};

export type SurveillanceTermDetailQueryParams = {
  pointId: string;
  periodGroupId?: string;
};

export type UpdateSurveillanceTermPeriodDateRequest = {
  pointId?: number;
  year: number | null;
  updateYear?: number;
  periodGroupId?: string;
  periodId?: string | null;
  periodSurveillanceType: SurveillanceTermPeriodType;
  startMM: string;
  startDD: string;
  endMM: string;
  endDD: string;
  surveillanceType?: SurveillanceTermTypeType;
  schedulePeriod: string;
};

export type UpdateSurveillanceTermBasicInfoRequest = {
  periodGroupId: number;
  pointId: number;
  periodId: number;
  year: number;
  periodGroupName: string;
  averageCalculationId?: string;
  surveillanceType: number;
  demandAiId?: string;
  demandUnitId?: string;
  maskTime?: string;
};

export type DeleteSurveillanceTermMonitoringParams = {
  pointId?: number;
  year: number;
  periodGroupId?: string;
  periodId?: string;
  schedulePeriod: string;
};

export type GetSurveillanceTermMonitoringSpecialParams = {
  periodGroupId?: string;
  pointId: string;
  year: number;
};

export type PeriodFormValues = {
  startMM: string;
  startDD: string;
  endMM: string;
  endDD: string;
};

export type SurveillanceTermTooltip = {
  timeRange: string;
  values: { key: string; label: string; value: string }[];
  plainText?: string;
};

export type CheckSurveillanceTermRegisterPeriodRequest = {
  pointId?: number;
  year: number;
  periodGroupId?: string;
  periodSurveillanceType: string;
  startMM: string;
  startDD: string;
  endMM: string;
  endDD: string;
};

export type SurveillanceTermState = {
  basicInfo?: SurveillanceTermBasicFormData;
};

export type SurveillanceTermActions = {
  setBasicInfo: (info?: SurveillanceTermBasicFormData) => void;
  clearBasicInfo: () => void;
};

export type SurveillanceTermStore = SurveillanceTermState & SurveillanceTermActions;
