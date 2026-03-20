import type { AlertLevelType, AlertType } from "./alarm.type";

export const SurveillanceDetailMode = {
  DEMAND: "demand",
  NORMAL: "normal",
};
export type SurveillanceDetailModeType =
  (typeof SurveillanceDetailMode)[keyof typeof SurveillanceDetailMode];

export const SurveillanceTypeKey = {
  UPDOWN: "LABELS_TYPE_UPDOWN",
  DEMAND: "LABELS_TYPE_DEMAND",
  CYCLE: "LABELS_TYPE_CYCLE",
  SCHEDULE: "LABELS_TYPE_SCHEDULE",
} as const;

export type SurveillanceTypeKeyType =
  (typeof SurveillanceTypeKey)[keyof typeof SurveillanceTypeKey];

export type SurveillanceDetailPoint = {
  pointId: number;
  pointName: string;
  userId: string;
  userType: number;
  userCheck: number;
};

export type SurveillanceDetailAlertHistory = {
  // base
  alertOutbreakTime: number;
  alertRestorationTime: number | null;
  alertLevelName: string;
  alertLevel: AlertLevelType;
  bgcolor: string;
  // demandFlg = 0
  alertTypeName: string;
  alertType: AlertType;
  // demandFlg = 1
  demandAnticipationValue: number | null;
  alertValue: number | null;
};

export type SurveillancePointItem = {
  pointId: number;
  pointName: string;
  userId: string;
  userType: number;
  userCheck: number;
};

export type SurveillanceDetailSettings = {
  // base
  check: number;
  surveillanceType: number[];
  surveillanceTypeKey: SurveillanceTypeKeyType;
  surveillanceTypeName: string;
  pointName: string;
  surveillanceId: string;
  periodGroupId: string;
  periodGroupName: string;
  // demandFlg = 0, analogFlg = 0
  periodSurveillanceType: string;
  periodPriority: string;
  // demandFlg = 0, analogFlg = 1
  upperAlertValue: string[];
  upperAlertRestorationValue: string[];
  lowerAlertValue: string[];
  lowerAlertRestorationValue: string[];
  // demandFlg = 1
  demandTypeName: string;
  upperAlertValue1: string;
  upperAlertValue2: string;
  upperAlertValue3: string;
  upperAlertValue4: string;

  pointList: SurveillancePointItem[];
  desiredValue: string;
};

export type SurveillanceDetail = {
  message: string;
  // demandFlg = 0 && analogFlg = 0 => remain point type
  demandFlg: number; // demandFlg = 1 => Pi
  analogFlg: number; // analogFlg = 1 => Ai
  demandCount: number;
  pointId: number;
  pointName: string;
  deviceName: string;
  measureType: string;
  alertHistoryList: SurveillanceDetailAlertHistory[];
  surveillanceInfoDetailBeanList: SurveillanceDetailSettings[];
  hideSurveillanceId: string;
  hidePeriodGroupId: number;
  hidePeriodGroupName: string;
};

export type DeleteSurveillanceSettingsQueryParams = {
  pointId?: number;
  hidePeriodGroupId?: string;
};
