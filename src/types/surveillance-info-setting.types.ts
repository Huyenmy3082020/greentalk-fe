/**
 * Surveillance Point Type constants and discriminated union types
 * for the Surveillance Info Setting screen.
 */

export const SurveillancePointType = {
  CYCLE: 0,
  DEMAND: 1,
  ANALOG: 2,
  SCHEDULE: 3,
} as const;

export type SurveillancePointTypeType =
  (typeof SurveillancePointType)[keyof typeof SurveillancePointType];

export type WorkType = "work" | "unwork";

export type DayOfWeekType = {
  sun: boolean;
  mon: boolean;
  tue: boolean;
  wed: boolean;
  thu: boolean;
  fri: boolean;
  sat: boolean;
};

/** Base response from API */
export interface SurveillanceInfoSettingResponse {
  pointId: number;
  periodGroupId: string;
  pointName: string;
  startDate: string;
  endDate: string;
  surveillancePointType: SurveillancePointTypeType;
  pointType: string;
}

/** API query params */
export interface GetInfoSettingParams {
  pointId: string;
  periodGroupId?: string;
}

// ─── Row Types per surveillance type ───────────────────────────

/** Common time range fields shared by all row types */
interface BaseRow {
  id: string;
  startHour: string;
  startMinute: string;
  endHour: string;
  endMinute: string;
}

/**
 * Type 1 — Demand: target + 4 alert level pairs + 4 messages
 */
export interface DemandRow extends BaseRow {
  targetValue: string;
  noteLightTrigger: string;
  noteLightRestore: string;
  noteHeavyTrigger: string;
  noteHeavyRestore: string;
  alertLightTrigger: string;
  alertLightRestore: string;
  alertHeavyTrigger: string;
  alertHeavyRestore: string;
  noteLightMessage: string;
  noteHeavyMessage: string;
  alertLightMessage: string;
  alertHeavyMessage: string;
}

/**
 * Type 2 — Analog: upper/lower limit pairs + 2 messages
 */
export interface AnalogRow extends BaseRow {
  upperLimitTrigger: string;
  upperLimitRestore: string;
  lowerLimitTrigger: string;
  lowerLimitRestore: string;
  upperLimitMessage: string;
  lowerLimitMessage: string;
}

/**
 * Type 3 — Schedule: control actions + limit time
 */
export interface ScheduleRow extends BaseRow {
  inTimeAction: string;
  endTimeAction: string;
  continuousLimitTime: string;
}

/**
 * Type 0 — Cycle: just a pattern reference
 */
export interface CycleRow extends BaseRow {
  cyclePatternId: string;
  cyclePatternName: string;
}

/** Discriminated union for all row types */
export type SurveillanceRow = DemandRow | AnalogRow | ScheduleRow | CycleRow;
