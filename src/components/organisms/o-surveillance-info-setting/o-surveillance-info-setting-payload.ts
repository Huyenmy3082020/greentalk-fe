import { EMPTY_DATA } from "@/lib/constants";
import {
  isAnalogRow,
  isCycleRow,
  isDemandRow,
  isScheduleRow,
} from "@/stores/surveillance-info-setting.store";
import {
  type AnalogRow,
  type CycleRow,
  type DemandRow,
  type GetInfoSettingParams,
  type ScheduleRow,
  type SurveillanceInfoSettingResponse,
  type SurveillanceRow,
  type ScheduleItem,
  PointType,
  type SurveillanceInfoSettingRequestBody,
} from "@/types";

const createBaseScheduleItem = (
  row: SurveillanceRow,
  data: SurveillanceInfoSettingResponse,
  queryParams: GetInfoSettingParams,
): ScheduleItem => ({
  periodId: row.periodId || "",
  hour: row.startHour,
  minute: row.startMinute,
  secondHour: row.endHour,
  secondMinute: row.endMinute,
  state: "",
  color: "",
  desiredValue: EMPTY_DATA,
  alertValueOfNoteLevelLight: "",
  restoreValueOfNoteLevelLight: "",
  alertValueOfNoteLevelHeavy: "",
  restoreValueOfNoteLevelHeavy: "",
  alertValueOfAlertLevelLight: "",
  restoreValueOfAlertLevelLight: "",
  alertValueOfAlertLevelHeavy: "",
  restoreValueOfAlertLevelHeavy: "",
  alertValueUpper: EMPTY_DATA,
  restoreValueUpper: EMPTY_DATA,
  alertValueLower: EMPTY_DATA,
  restoreValueLower: EMPTY_DATA,
  controlStatus: "",
  controlEndStatus: "",
  analogValue: "",
  analogEnumString: "",
  analogValueEnd: "",
  controlLimitTime: "",
  cyclePatternId: "",
  cyclePatternName: "",
  cycleSurveillanceTime: "",
  cycleSurveillanceOrder: "",
  analogEnumEndString: "",
  messageAtNoteLevelLight: "",
  messageAtNoteLevelHeavy: "",
  messageAtAlertLevelLight: "",
  messageAtAlertLevelHeavy: "",
  alertValue: "",
  restoreValue: "",
  disabled: "",
  type: queryParams.suType || data.type || "",
  pointType: data.pointType || "",
  cyclePatternControlList: [],
});

/**
 * Format trigger/restore pair for state CSV.
 * Returns "trigger/restore" if both exist, or "-" if empty.
 */
const formatPair = (trigger: string, restore: string): string => {
  if (!trigger && !restore) return EMPTY_DATA;
  return `${trigger || EMPTY_DATA}/${restore || EMPTY_DATA}`;
};

/**
 * Build concatenated time string: HHMM + HHMM (no separator)
 */
const buildTimeString = (row: {
  startHour: string;
  startMinute: string;
  endHour: string;
  endMinute: string;
}): string => `${row.startHour}${row.startMinute}${row.endHour}${row.endMinute}`;

/**
 * TYPE 1 - Demand state: ,{time},{target},{noteLight T/R},{noteHeavy T/R},{alertLight T/R},{alertHeavy T/R},{disabled},
 */
const serializeDemandRow = (row: DemandRow, base: ScheduleItem): ScheduleItem => {
  const time = buildTimeString(row);
  const noteLight = formatPair(row.noteLightTrigger, row.noteLightRestore);
  const noteHeavy = formatPair(row.noteHeavyTrigger, row.noteHeavyRestore);
  const alertLight = formatPair(row.alertLightTrigger, row.alertLightRestore);
  const alertHeavy = formatPair(row.alertHeavyTrigger, row.alertHeavyRestore);
  const target = row.targetValue || EMPTY_DATA;
  const disabled = base.disabled || "";

  const state = `,${time},${target},${noteLight},${noteHeavy},${alertLight},${alertHeavy},${disabled}`;

  return {
    ...base,
    state,
    desiredValue: target,
    alertValueOfNoteLevelLight: row.noteLightTrigger,
    restoreValueOfNoteLevelLight: row.noteLightRestore,
    alertValueOfNoteLevelHeavy: row.noteHeavyTrigger,
    restoreValueOfNoteLevelHeavy: row.noteHeavyRestore,
    alertValueOfAlertLevelLight: row.alertLightTrigger,
    restoreValueOfAlertLevelLight: row.alertLightRestore,
    alertValueOfAlertLevelHeavy: row.alertHeavyTrigger,
    restoreValueOfAlertLevelHeavy: row.alertHeavyRestore,
    messageAtNoteLevelLight: row.noteLightMessage || "",
    messageAtNoteLevelHeavy: row.noteHeavyMessage || "",
    messageAtAlertLevelLight: row.alertLightMessage || "",
    messageAtAlertLevelHeavy: row.alertHeavyMessage || "",
  };
};

/**
 * TYPE 2 - Analog state: ,{time},{upperTrigger},{upperRestore},{lowerTrigger},{lowerRestore},{disabled},
 */
const serializeAnalogRow = (row: AnalogRow, base: ScheduleItem): ScheduleItem => {
  const time = buildTimeString(row);
  const upperT = row.upperLimitTrigger || EMPTY_DATA;
  const upperR = row.upperLimitRestore || EMPTY_DATA;
  const lowerT = row.lowerLimitTrigger || EMPTY_DATA;
  const lowerR = row.lowerLimitRestore || EMPTY_DATA;
  const disabled = base.disabled || "";

  const state = `,${time},${upperT},${upperR},${lowerT},${lowerR},${disabled}`;

  return {
    ...base,
    state,
    alertValueUpper: (upperT === EMPTY_DATA ? null : upperT) as any,
    restoreValueUpper: (upperR === EMPTY_DATA ? null : upperR) as any,
    alertValueLower: (lowerT === EMPTY_DATA ? null : lowerT) as any,
    restoreValueLower: (lowerR === EMPTY_DATA ? null : lowerR) as any,
  };
};

/**
 * TYPE 3 - Schedule state: ,{time},{inTimeAction},{endTimeAction},{limitTime},{disabled},
 */
const serializeScheduleRow = (row: ScheduleRow, base: ScheduleItem, pt: string): ScheduleItem => {
  const item = { ...base };
  const time = buildTimeString(row);
  const disabled = base.disabled || "";

  const inAction = row.inTimeAction === EMPTY_DATA ? null : row.inTimeAction;
  const endAction = row.endTimeAction === EMPTY_DATA ? null : row.endTimeAction;
  const limitTime = row.continuousLimitTime === EMPTY_DATA ? null : row.continuousLimitTime;

  item.state = `,${time},${inAction ?? ""},${endAction ?? ""},${limitTime ?? ""},${disabled}`;

  if (pt === PointType.DO) {
    item.controlStatus = inAction as any;
    item.controlEndStatus = endAction as any;
    item.controlLimitTime = limitTime as any;
  } else if (pt === PointType.AO) {
    item.analogValue = inAction as any;
    item.analogValueEnd = endAction as any;
    item.controlLimitTime = limitTime as any;
  } else if (pt === PointType.AO_ENUM) {
    item.analogEnumString = inAction as any;
    item.analogEnumEndString = endAction as any;
    item.controlLimitTime = limitTime as any;
  } else {
    item.controlStatus = inAction as any;
    item.controlEndStatus = endAction as any;
    item.controlLimitTime = limitTime as any;
  }

  return item;
};

/**
 * TYPE 4 - Cycle state: ,{patternId},{patternName},{orderId},{cycleTime},{controlFor},{controlEnd},{limitTime},... (repeating per step)
 */
const serializeCycleRow = (row: CycleRow, base: ScheduleItem): ScheduleItem => {
  const controlList = row.cyclePatternControlList.map((c, idx) => ({
    orderId: c.orderId || (idx + 1).toString(),
    cyclePatternTime: c.cyclePatternTime,
    controlFor: (c.controlFor === EMPTY_DATA ? null : c.controlFor) as any,
    controlEnd: (c.controlEnd === EMPTY_DATA ? null : c.controlEnd) as any,
    limitTime: (c.limitTime === EMPTY_DATA ? null : c.limitTime) as any,
    limitTimeString: c.limitTimeString,
  }));

  const stateSegments = controlList.map(
    (c) =>
      `${row.cyclePatternId},${row.cyclePatternName},${c.orderId},${c.cyclePatternTime},${c.controlFor},${c.controlEnd},${c.limitTime}`,
  );
  const state = `,${stateSegments.join(",")},`;

  return {
    ...base,
    state,
    cyclePatternId: Number(row.cyclePatternId),
    cyclePatternName: row.cyclePatternName,
    controlStatus: (row.inTimeAction === EMPTY_DATA ? null : row.inTimeAction) as any,
    controlEndStatus: (row.endTimeAction === EMPTY_DATA ? null : row.endTimeAction) as any,
    controlLimitTime: (row.continuousLimitTime === EMPTY_DATA
      ? null
      : row.continuousLimitTime) as any,
    cyclePatternControlList: controlList,
  };
};

const serializeRows = (
  rows: SurveillanceRow[],
  data: SurveillanceInfoSettingResponse,
  queryParams: GetInfoSettingParams,
): ScheduleItem[] => {
  return rows.map((row) => {
    const base = createBaseScheduleItem(row, data, queryParams);
    if (isDemandRow(row)) return serializeDemandRow(row, base);
    if (isAnalogRow(row)) return serializeAnalogRow(row, base);
    if (isScheduleRow(row)) return serializeScheduleRow(row, base, data.pointType);
    if (isCycleRow(row)) return serializeCycleRow(row, base);
    return base;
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
  queryParams: GetInfoSettingParams;
  basicInfo: any;
}

export const buildSavePayload = ({
  data,
  workRows,
  unworkRows,
  workDays,
  unworkDays,
  globalMessages,
  queryParams,
  basicInfo,
}: BuildPayloadParams): SurveillanceInfoSettingRequestBody => {
  const pType = data.periodSurveillanceType || queryParams.periodSurveillanceType || null;
  let finalWorkCheck: ScheduleItem[] = [];
  let finalUnworkCheck: ScheduleItem[] = [];

  if (String(pType) === "1") {
    finalWorkCheck = serializeRows(workRows, data, queryParams);
    finalUnworkCheck = serializeRows(unworkRows, data, queryParams);
  } else if (String(pType) === "2") {
    finalUnworkCheck = serializeRows(unworkRows, data, queryParams);
  } else {
    finalUnworkCheck = serializeRows(unworkRows, data, queryParams);
  }

  return {
    pointId: data.pointId.toString(),
    pointType: data.pointType,
    surveillancePointType: data.surveillancePointType.toString(),

    startDate:
      queryParams.startMM && queryParams.startDD
        ? queryParams.startMM + queryParams.startDD
        : data.startDate,
    startMm: queryParams.startMM || data.startMm,
    startDd: queryParams.startDD || data.startDd,
    endDate:
      queryParams.endMM && queryParams.endDD ? queryParams.endMM + queryParams.endDD : data.endDate,
    endMm: queryParams.endMM || data.endMm,
    endDd: queryParams.endDD || data.endDd,
    year: queryParams.year?.toString() || data.year || null,

    periodGroupId: data.periodGroupId || null,
    periodGroupName:
      queryParams.periodGroupName || data.periodGroupName || basicInfo?.periodGroupName || null,
    periodId: data.periodId || null,
    cycle: data.cycle || basicInfo?.cycle || null,
    mask: data.mask || basicInfo?.mask || null,

    demandValueUnitId: queryParams.demandValueUnitId?.toString() || data.demandValueUnitId || null,
    demandAi: data.demandAi || null,
    periodSurveillanceType: pType,
    type: queryParams.type || data.type,

    workWeek: workDays.map((d) => d.toString()),
    unworkWeek: unworkDays.map((d) => d.toString()),

    workScheduleCheck: finalWorkCheck,
    unworkScheduleCheck: finalUnworkCheck,

    demandMessageNoteLevelLight: globalMessages.demandMessageNoteLevelLight,
    demandMessageNoteLevelHeavy: globalMessages.demandMessageNoteLevelHeavy,
    demandMessageAlertLevelLight: globalMessages.demandMessageAlertLevelLight,
    demandMessageAlertLevelHeavy: globalMessages.demandMessageAlertLevelHeavy,
    analogMessageAlertUpper:
      globalMessages.analogMessageAlertUpper === EMPTY_DATA
        ? ""
        : globalMessages.analogMessageAlertUpper,
    analogMessageAlertLower:
      globalMessages.analogMessageAlertLower === EMPTY_DATA
        ? ""
        : globalMessages.analogMessageAlertLower,

    messageMaxLength: data.messageMaxLength || null,
    averageCalculationId: data.averageCalculationId || null,
  };
};
