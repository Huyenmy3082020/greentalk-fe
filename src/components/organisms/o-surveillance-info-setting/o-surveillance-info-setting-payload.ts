import type {
  AnalogRow,
  CycleRow,
  DemandRow,
  ScheduleRow,
  SurveillanceInfoSettingRequestBody,
  SurveillanceInfoSettingResponse,
  SurveillanceRow,
} from "@/types";

import {
  isAnalogRow,
  isCycleRow,
  isDemandRow,
  isScheduleRow,
} from "@/stores/surveillance-info-setting.store";

/**
 * Serialize a Demand row into old CSV string format
 * Format: HHMMHHMM,targetValue,noteLightT/R,noteHeavyT/R,alertLightT/R,alertHeavyT/R
 */
const serializeDemandRow = (row: DemandRow): string => {
  const time = `${row.startHour}${row.startMinute}${row.endHour}${row.endMinute}`;

  const formatPair = (trigger: string, restore: string) => {
    if (!trigger && !restore) return "";
    return `${trigger}/${restore}`;
  };

  const noteLight = formatPair(row.noteLightTrigger, row.noteLightRestore);
  const noteHeavy = formatPair(row.noteHeavyTrigger, row.noteHeavyRestore);
  const alertLight = formatPair(row.alertLightTrigger, row.alertLightRestore);
  const alertHeavy = formatPair(row.alertHeavyTrigger, row.alertHeavyRestore);

  return `${time},${row.targetValue},${noteLight},${noteHeavy},${alertLight},${alertHeavy}`;
};

/**
 * Serialize an Analog row into old CSV string format
 * Format: HHMMHHMM,upperLimitT/R,lowerLimitT/R
 */
const serializeAnalogRow = (row: AnalogRow): string => {
  const time = `${row.startHour}${row.startMinute}${row.endHour}${row.endMinute}`;

  const formatPair = (trigger: string, restore: string) => {
    if (!trigger && !restore) return "";
    return `${trigger}/${restore}`;
  };

  const upper = formatPair(row.upperLimitTrigger, row.upperLimitRestore);
  const lower = formatPair(row.lowerLimitTrigger, row.lowerLimitRestore);

  return `${time},${upper},${lower}`;
};

/**
 * Serialize a Schedule row into old CSV string format
 * Format: HHMMHHMM,inTimeAction,endTimeAction,limitTime
 */
const serializeScheduleRow = (row: ScheduleRow): string => {
  const time = `${row.startHour}${row.startMinute}${row.endHour}${row.endMinute}`;
  return `${time},${row.inTimeAction},${row.endTimeAction},${row.continuousLimitTime}`;
};

/**
 * Serialize a Cycle row into old CSV string format
 * Format: HHMMHHMM,cyclePatternId
 */
const serializeCycleRow = (row: CycleRow): string => {
  const time = `${row.startHour}${row.startMinute}${row.endHour}${row.endMinute}`;
  return `${time},${row.cyclePatternId}`;
};

/**
 * Convert a row array to the final string[] for the API
 */
const serializeRows = (rows: SurveillanceRow[]): string[] => {
  return rows.map((row) => {
    if (isDemandRow(row)) return serializeDemandRow(row);
    if (isAnalogRow(row)) return serializeAnalogRow(row);
    if (isScheduleRow(row)) return serializeScheduleRow(row);
    if (isCycleRow(row)) return serializeCycleRow(row);
    return "";
  });
};

interface BuildPayloadParams {
  data: SurveillanceInfoSettingResponse;
  workRows: SurveillanceRow[];
  unworkRows: SurveillanceRow[];
  workDays: number[];
  unworkDays: number[];
  globalMessages: {
    demandMessageNoteLevelLight: string;
    demandMessageNoteLevelHeavy: string;
    demandMessageAlertLevelLight: string;
    demandMessageAlertLevelHeavy: string;
    analogMessageAlertUpper: string;
    analogMessageAlertLower: string;
  };
}

export const buildSavePayload = ({
  data,
  workRows,
  unworkRows,
  workDays,
  unworkDays,
  globalMessages,
}: BuildPayloadParams): SurveillanceInfoSettingRequestBody => {
  return {
    pointId: data.pointId.toString(),
    pointType: data.pointType,
    surveillancePointType: data.surveillancePointType.toString(),

    startDate: data.startDate || "",
    startMm: data.startMm || "",
    startDd: data.startDd || "",
    endDate: data.endDate || "",
    endMm: data.endMm || "",
    endDd: data.endDd || "",
    year: data.year || "",

    periodGroupId: data.periodGroupId || "",
    periodGroupName: data.periodGroupName || "",
    periodId: data.periodId || "",
    cycle: data.cycle || "",
    mask: data.mask || "",

    demandValueUnitId: data.demandValueUnitId || "",
    demandAi: data.demandAi || "",
    periodSurveillanceType: data.periodSurveillanceType || "",
    type: data.type || "",

    workWeek: workDays.map((d) => d.toString()),
    unworkWeek: unworkDays.map((d) => d.toString()),

    workScheduleCheck: serializeRows(workRows),
    unworkScheduleCheck: serializeRows(unworkRows),

    demandMessageNoteLevelLight: globalMessages.demandMessageNoteLevelLight,
    demandMessageNoteLevelHeavy: globalMessages.demandMessageNoteLevelHeavy,
    demandMessageAlertLevelLight: globalMessages.demandMessageAlertLevelLight,
    demandMessageAlertLevelHeavy: globalMessages.demandMessageAlertLevelHeavy,
    analogMessageAlertUpper: globalMessages.analogMessageAlertUpper,
    analogMessageAlertLower: globalMessages.analogMessageAlertLower,

    messageMaxLength: data.messageMaxLength || "",
    averageCalculationId: data.averageCalculationId || "",
  };
};
