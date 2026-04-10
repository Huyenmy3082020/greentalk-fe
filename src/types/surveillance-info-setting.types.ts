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

/**
 * Disable codes returned from API indicating active control commands exist.
 * "100" = Note Light (注意(軽)), "200" = Note Heavy (注意(重)),
 * "300" = Alert Light (警報(軽)), "400" = Alert Heavy (警報(重))
 */
export const DisableCode = {
  NOTE_LIGHT: "100",
  NOTE_HEAVY: "200",
  ALERT_LIGHT: "300",
  ALERT_HEAVY: "400",
} as const;

export const DisableCodeAnalog = {
  UPPER_LIMIT: "200",
  LOWER_LIMIT: "201",
} as const;

export type DisableCodeType = (typeof DisableCode)[keyof typeof DisableCode];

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

/**
 * Cycle pattern control nested object in schedules
 */
export interface CyclePatternControl {
  orderId: string;
  cyclePatternTime: string;
  controlFor: string;
  controlEnd: string;
  limitTime: string;
  limitTimeString: string;
}

/**
 * Work/Unwork schedule list item
 */
export interface ScheduleItem {
  periodId: string;
  hour: string;
  minute: string;
  secondHour: string;
  secondMinute: string;
  state: string;
  color: string;
  desiredValue: string;
  alertValueOfNoteLevelLight: string;
  restoreValueOfNoteLevelLight: string;
  alertValueOfNoteLevelHeavy: string;
  restoreValueOfNoteLevelHeavy: string;
  alertValueOfAlertLevelLight: string;
  restoreValueOfAlertLevelLight: string;
  alertValueOfAlertLevelHeavy: string;
  restoreValueOfAlertLevelHeavy: string;
  alertValueUpper: string;
  restoreValueUpper: string;
  alertValueLower: string;
  restoreValueLower: string;
  controlStatus: string;
  controlEndStatus: string;
  analogValue: string;
  analogEnumString: string;
  analogValueEnd: string;
  controlLimitTime: string;
  cyclePatternId: string | number;
  cyclePatternName: string;
  cycleSurveillanceTime: string;
  cycleSurveillanceOrder: string;
  analogEnumEndString: string;
  messageAtNoteLevelLight: string;
  messageAtNoteLevelHeavy: string;
  messageAtAlertLevelLight: string;
  messageAtAlertLevelHeavy: string;
  alertValue: string;
  restoreValue: string;
  disabled: string;
  type: string;
  pointType: string;
  cyclePatternControlList: CyclePatternControl[];
}

/**
 * Wording select list option (AoEnum / CyclePattern)
 * - AoEnum: selectValue is a single string
 * - CyclePattern: selectValue is string[] with CSV format "order,time,inTimeAction,endTimeAction,continuousLimitTime,"
 */
export interface WordingSelectOption {
  id: number;
  selectValue: string | string[];
  selectName: string;
  selected: string | null;
}

/**
 * Parsed cycle step row from selectValue CSV.
 * Each string "order,time,inTimeAction,endTimeAction,continuousLimitTime," maps to one CycleStep.
 */
export interface CycleStep {
  id: string;
  /** Step order (1-based) */
  order: number;
  /** Monitoring time in minutes, displayed as "Xm" */
  time: string;
  /** Control action during the interval (e.g. "ON", "OFF", numeric, or "-") */
  inTimeAction: string;
  /** Control action at end of the interval */
  endTimeAction: string;
  /** Continuous control limit time in minutes, or "-" if not set */
  continuousLimitTime: string;
}

/** Base response from API */
export interface SurveillanceInfoSettingResponse {
  pointId: number;
  pointType: string;
  surveillancePointType: SurveillancePointTypeType | string | number;
  startDate: string | null;
  startMm: string | null;
  startDd: string | null;
  endDate: string | null;
  endMm: string | null;
  endDd: string | null;
  year: string | null;
  periodGroupId: string | null;
  periodGroupName: string | null;
  periodId: string | null;
  cycle: string | null;
  mask: string | null;
  demandValueUnitId: string | null;
  demandAi: string | null;
  periodSurveillanceType: string | null;
  type: string | null;
  workWeek: string[] | null;
  unworkWeek: string[] | null;
  workScheduleCheck: string[] | null;
  unworkScheduleCheck: string[] | null;
  demandMessageNoteLevelLight: string | null;
  demandMessageNoteLevelHeavy: string | null;
  demandMessageAlertLevelLight: string | null;
  demandMessageAlertLevelHeavy: string | null;
  analogMessageAlertUpper: string | null;
  analogMessageAlertLower: string | null;
  messageMaxLength: string | null;
  averageCalculationId: string | null;
  wordingValueUnit: string | null;
  wordingSelectAoEnumList: WordingSelectOption[] | null;
  wordingSelectCyclePatternList: WordingSelectOption[] | null;
  wordingPageTitlePointName: string | null;
  workScheduleList: ScheduleItem[] | null;
  unworkScheduleList: ScheduleItem[] | null;
}

/** API query params (payload) */
export type GetInfoSettingParams = {
  periodGroupId?: number | string;
  pointId: number | string;
  periodId?: number | string;
  year?: number | string;
  surveillancePointType?: string;
  periodGroupName?: string;
  cycle?: string;
  mask?: string;
  demandAi?: string;
  demandAiId?: string;
  demandValueUnitId?: number | string;
  periodSurveillanceType?: string;
  startMM?: string;
  startDD?: string;
  endMM?: string;
  endDD?: string;
  averageCalculationId?: number | string;
  schedulePeriod?: string;
  updateYear?: string;
  surveillanceType?: number | string;
  demandUnitId?: string;
  maskTime?: string;
  type?: string;
  suType?: string;
};

export interface SurveillanceInfoSettingRequestBody {
  pointId: string;
  pointType: string;
  surveillancePointType: string;

  // Thông tin thời gian (Date & Period)
  startDate: string | null;
  startMm: string | null;
  startDd: string | null;
  endDate: string | null;
  endMm: string | null;
  endDd: string | null;
  year: string | null;

  // Nhóm chu kỳ và định danh
  periodGroupId: string | null;
  periodGroupName: string | null;
  periodId: string | null;
  cycle: string | null;
  mask: string | null;

  // Đơn vị và giá trị nhu cầu (Demand)
  demandValueUnitId: string | null;
  demandAi: string | null;
  periodSurveillanceType: string | null;
  type: string | null;

  // Lịch trình làm việc (Arrays)
  workWeek: string[];
  unworkWeek: string[];
  workScheduleCheck: ScheduleItem[];
  unworkScheduleCheck: ScheduleItem[];

  // Thông báo và ngưỡng cảnh báo
  demandMessageNoteLevelLight: string;
  demandMessageNoteLevelHeavy: string;
  demandMessageAlertLevelLight: string;
  demandMessageAlertLevelHeavy: string;

  // Ngưỡng tín hiệu Analog và giới hạn
  analogMessageAlertUpper: string;
  analogMessageAlertLower: string;
  messageMaxLength: string | null;
  averageCalculationId: string | null;
}

// ─── Row Types per surveillance type ───────────────────────────

/** Common time range fields shared by all row types */
interface BaseRow {
  id: string;
  /** Preserved periodId from original API data (e.g. "214,") */
  periodId: string;
  startHour: string;
  startMinute: string;
  endHour: string;
  endMinute: string;
  /** Comma-separated disable codes from API (e.g. "100,200,"). Non-empty means row has active controls. */
  disabled: string;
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
  // analogValue: string;
  // analogValueEnd: string;
}

/**
 * Type 0 — Cycle: just a pattern reference
 */
export interface CycleRow extends BaseRow {
  cyclePatternId: string;
  cyclePatternName: string;
  inTimeAction: string;
  endTimeAction: string;
  continuousLimitTime: string;
  cyclePatternControlList: CyclePatternControl[];
}

/** Discriminated union for all row types */
export type SurveillanceRow = DemandRow | AnalogRow | ScheduleRow | CycleRow;
