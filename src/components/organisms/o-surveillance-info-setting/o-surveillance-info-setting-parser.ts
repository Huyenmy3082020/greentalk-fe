import { nanoid } from "nanoid";

import { EMPTY_DATA } from "@/lib/constants";
import {
  type AnalogRow,
  type CycleRow,
  type DemandRow,
  type ScheduleRow,
  type SurveillanceRow,
  type ScheduleItem,
  type WordingSelectOption,
  SurveillancePointType,
  PointType,
} from "@/types";

const parseDemandRow = (item: ScheduleItem): DemandRow => ({
  id: nanoid(),
  periodId: item.periodId || "",
  startHour: item.hour,
  startMinute: item.minute,
  endHour: item.secondHour,
  endMinute: item.secondMinute,
  targetValue: item.desiredValue === EMPTY_DATA ? "" : item.desiredValue,
  noteLightTrigger: item.alertValueOfNoteLevelLight,
  noteLightRestore: item.restoreValueOfNoteLevelLight,
  noteHeavyTrigger: item.alertValueOfNoteLevelHeavy,
  noteHeavyRestore: item.restoreValueOfNoteLevelHeavy,
  alertLightTrigger: item.alertValueOfAlertLevelLight,
  alertLightRestore: item.restoreValueOfAlertLevelLight,
  alertHeavyTrigger: item.alertValueOfAlertLevelHeavy,
  alertHeavyRestore: item.restoreValueOfAlertLevelHeavy,
  noteLightMessage: item.messageAtNoteLevelLight,
  noteHeavyMessage: item.messageAtNoteLevelHeavy,
  alertLightMessage: item.messageAtAlertLevelLight,
  alertHeavyMessage: item.messageAtAlertLevelHeavy,
});

const parseAnalogRow = (item: ScheduleItem): AnalogRow => ({
  id: nanoid(),
  periodId: item.periodId || "",
  startHour: item.hour,
  startMinute: item.minute,
  endHour: item.secondHour,
  endMinute: item.secondMinute,
  upperLimitTrigger: item.alertValueUpper,
  upperLimitRestore: item.restoreValueUpper,
  lowerLimitTrigger: item.alertValueLower,
  lowerLimitRestore: item.restoreValueLower,
  // Analog row messages are managed globally in this UI, but we initialize empty fields for row
  upperLimitMessage: "",
  lowerLimitMessage: "",
});

const parseScheduleRow = (item: ScheduleItem): ScheduleRow => {
  let inTimeAction = "";
  let endTimeAction = "";
  let limitTime = "";

  // const pt = item.pointType?.toLowerCase();

  // // Parse from state string if available (Format: inTimeAction,endTimeAction,limitTime)
  // const stateParts = item.state ? item.state.split(",") : [];

  // if (pt === "do") {
  //   inTimeAction = item.controlStatus || stateParts[0] || "";
  //   endTimeAction = item.controlEndStatus || stateParts[1] || "";
  //   limitTime = item.controlLimitTime || stateParts[2] || "";
  // } else if (pt === "ao") {
  //   inTimeAction = item.analogValue || stateParts[0] || "";
  //   endTimeAction = item.analogValueEnd || stateParts[1] || "";
  //   limitTime = item.controlLimitTime || stateParts[2] || "";
  // } else if (pt === "aoenum") {
  //   inTimeAction = item.analogEnumString || stateParts[0] || "";
  //   endTimeAction = item.analogEnumEndString || stateParts[1] || "";
  //   limitTime = item.controlLimitTime || stateParts[2] || "";
  // } else {
  //   // Fallback if pointType is empty but state has values
  //   inTimeAction =
  //     item.controlStatus || stateParts[0] || item.analogValue || item.analogEnumString || "";
  //   endTimeAction =
  //     item.controlEndStatus ||
  //     stateParts[1] ||
  //     item.analogValueEnd ||
  //     item.analogEnumEndString ||
  //     "";
  //   limitTime = item.controlLimitTime || stateParts[2] || "";
  // }

  const pt = item.pointType;

  // Parse from state string if available (Format: inTimeAction,endTimeAction,limitTime)
  const stateParts = item.state ? item.state.split(",") : [];

  if (pt === PointType.DO) {
    inTimeAction = item.controlStatus || stateParts[0] || "";
    endTimeAction = item.controlEndStatus || stateParts[1] || "";
    limitTime = item.controlLimitTime || stateParts[2] || "";
  } else if (pt === PointType.AO) {
    inTimeAction = item.analogValue || stateParts[0] || "";
    endTimeAction = item.analogValueEnd || stateParts[1] || "";
    limitTime = item.controlLimitTime || stateParts[2] || "";
  } else if (pt === PointType.AO_ENUM) {
    inTimeAction = item.analogEnumString || stateParts[0] || "";
    endTimeAction = item.analogEnumEndString || stateParts[1] || "";
    limitTime = item.controlLimitTime || stateParts[2] || "";
  } else {
    // Fallback if pointType is empty but state has values
    inTimeAction =
      item.controlStatus || stateParts[0] || item.analogValue || item.analogEnumString || "";
    endTimeAction =
      item.controlEndStatus ||
      stateParts[1] ||
      item.analogValueEnd ||
      item.analogEnumEndString ||
      "";
    limitTime = item.controlLimitTime || stateParts[2] || "";
  }

  return {
    id: nanoid(),
    periodId: item.periodId || "",
    startHour: item.hour,
    startMinute: item.minute,
    endHour: item.secondHour,
    endMinute: item.secondMinute,
    inTimeAction,
    endTimeAction,
    continuousLimitTime: limitTime,
  };
};

const parseCycleRow = (item: ScheduleItem, cyclePatterns: WordingSelectOption[]): CycleRow => {
  const patternId = item.cyclePatternId?.toString() || "";
  const patternName =
    item.cyclePatternName ||
    cyclePatterns.find((p) => p.id.toString() === patternId)?.selectName ||
    patternId;

  return {
    id: nanoid(),
    periodId: item.periodId || "",
    startHour: item.hour,
    startMinute: item.minute,
    endHour: item.secondHour,
    endMinute: item.secondMinute,
    cyclePatternId: patternId,
    cyclePatternName: patternName,
    inTimeAction: item.controlStatus,
    endTimeAction: item.controlEndStatus,
    continuousLimitTime: item.controlLimitTime,
    cyclePatternControlList: item.cyclePatternControlList || [],
  };
};

export const parseScheduleListToRows = (
  list: ScheduleItem[] | null,
  type: number | string,
  cyclePatterns: WordingSelectOption[] | null,
): SurveillanceRow[] => {
  if (!list || list.length === 0) return [];

  const typeNum = Number(type);

  return list.map((item) => {
    switch (typeNum) {
      case SurveillancePointType.DEMAND:
        return parseDemandRow(item);
      case SurveillancePointType.ANALOG:
        return parseAnalogRow(item);
      case SurveillancePointType.SCHEDULE:
        return parseScheduleRow(item);
      case SurveillancePointType.CYCLE:
        return parseCycleRow(item, cyclePatterns || []);
      default:
        return parseAnalogRow(item);
    }
  });
};
