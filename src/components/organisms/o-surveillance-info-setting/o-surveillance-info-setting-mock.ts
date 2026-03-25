import {
  SurveillancePointType,
  type AnalogRow,
  type CycleRow,
  type DemandRow,
  type ScheduleRow,
  type SurveillancePointTypeType,
  type SurveillanceRow,
} from "@/types";

/**
 * Mock data factory for Demand type (type 1)
 */
const createDemandMockRows = (): DemandRow[] => [
  {
    id: "demand-1",
    startHour: "00",
    startMinute: "00",
    endHour: "03",
    endMinute: "00",
    targetValue: "100",
    noteLightTrigger: "70",
    noteLightRestore: "60",
    noteHeavyTrigger: "80",
    noteHeavyRestore: "70",
    alertLightTrigger: "90",
    alertLightRestore: "80",
    alertHeavyTrigger: "95",
    alertHeavyRestore: "90",
    noteLightMessage: "注意(軽)",
    noteHeavyMessage: "注意(重)",
    alertLightMessage: "警報(軽)",
    alertHeavyMessage: "警報(重)",
  },
  {
    id: "demand-2",
    startHour: "08",
    startMinute: "00",
    endHour: "12",
    endMinute: "00",
    targetValue: "120",
    noteLightTrigger: "80",
    noteLightRestore: "70",
    noteHeavyTrigger: "90",
    noteHeavyRestore: "80",
    alertLightTrigger: "100",
    alertLightRestore: "90",
    alertHeavyTrigger: "110",
    alertHeavyRestore: "100",
    noteLightMessage: "",
    noteHeavyMessage: "",
    alertLightMessage: "",
    alertHeavyMessage: "",
  },
];

/**
 * Mock data factory for Analog type (type 2)
 */
const createAnalogMockRows = (): AnalogRow[] => [
  {
    id: "analog-1",
    startHour: "00",
    startMinute: "00",
    endHour: "03",
    endMinute: "00",
    upperLimitTrigger: "80",
    upperLimitRestore: "60",
    lowerLimitTrigger: "30",
    lowerLimitRestore: "40",
    upperLimitMessage: "上限発生",
    lowerLimitMessage: "下限発生",
  },
  {
    id: "analog-2",
    startHour: "06",
    startMinute: "00",
    endHour: "09",
    endMinute: "00",
    upperLimitTrigger: "80",
    upperLimitRestore: "60",
    lowerLimitTrigger: "30",
    lowerLimitRestore: "40",
    upperLimitMessage: "",
    lowerLimitMessage: "",
  },
  {
    id: "analog-3",
    startHour: "13",
    startMinute: "00",
    endHour: "16",
    endMinute: "00",
    upperLimitTrigger: "80",
    upperLimitRestore: "60",
    lowerLimitTrigger: "30",
    lowerLimitRestore: "40",
    upperLimitMessage: "",
    lowerLimitMessage: "",
  },
  {
    id: "analog-4",
    startHour: "16",
    startMinute: "00",
    endHour: "20",
    endMinute: "00",
    upperLimitTrigger: "80",
    upperLimitRestore: "60",
    lowerLimitTrigger: "30",
    lowerLimitRestore: "40",
    upperLimitMessage: "",
    lowerLimitMessage: "",
  },
];

/**
 * Mock data factory for Schedule type (type 3)
 */
const createScheduleMockRows = (): ScheduleRow[] => [
  {
    id: "schedule-1",
    startHour: "00",
    startMinute: "00",
    endHour: "03",
    endMinute: "00",
    inTimeAction: "ON",
    endTimeAction: "ON",
    continuousLimitTime: "1",
  },
  {
    id: "schedule-2",
    startHour: "08",
    startMinute: "00",
    endHour: "12",
    endMinute: "00",
    inTimeAction: "OFF",
    endTimeAction: "ON",
    continuousLimitTime: "10",
  },
];

/**
 * Mock data factory for Cycle type (type 0)
 */
const createCycleMockRows = (): CycleRow[] => [
  {
    id: "cycle-1",
    startHour: "00",
    startMinute: "00",
    endHour: "08",
    endMinute: "00",
    cyclePatternId: "pattern-a",
    cyclePatternName: "パターンA (夏季)",
    inTimeAction: "ON",
    endTimeAction: "ON",
    continuousLimitTime: "5",
    cyclePatternControlList: [],
  },
  {
    id: "cycle-2",
    startHour: "08",
    startMinute: "00",
    endHour: "16",
    endMinute: "00",
    cyclePatternId: "pattern-b",
    cyclePatternName: "パターンB (冬季)",
    inTimeAction: "OFF",
    endTimeAction: "ON",
    continuousLimitTime: "10",
    cyclePatternControlList: [],
  },
  {
    id: "cycle-3",
    startHour: "16",
    startMinute: "00",
    endHour: "24",
    endMinute: "00",
    cyclePatternId: "pattern-c",
    cyclePatternName: "パターンC (春季)",
    inTimeAction: "ON",
    endTimeAction: "OFF",
    continuousLimitTime: "15",
    cyclePatternControlList: [],
  },
];

/**
 * Get mock rows based on surveillance point type.
 * Used to populate the table for testing/development.
 */
export const getMockRowsByType = (type: SurveillancePointTypeType): SurveillanceRow[] => {
  switch (type) {
    case SurveillancePointType.DEMAND:
      return createDemandMockRows();
    case SurveillancePointType.ANALOG:
      return createAnalogMockRows();
    case SurveillancePointType.SCHEDULE:
      return createScheduleMockRows();
    case SurveillancePointType.CYCLE:
      return createCycleMockRows();
    default:
      return [];
  }
};
