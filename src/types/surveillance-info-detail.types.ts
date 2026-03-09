export const SurveillanceDetailMode = {
  DEMAND: "demand",
  NORMAL: "normal",
};
export type SurveillanceDetailModeType =
  (typeof SurveillanceDetailMode)[keyof typeof SurveillanceDetailMode];

export type SurveillanceDetailPoint = {
  pointId: number;
  pointName: string;
  userId: string;
  userType: number;
  userCheck: number;
};

export type SurveillanceDetail = {
  surveillanceId: string;
  surveillanceType: number[];
  surveillanceTypeName: string;
  periodGroupId: number;
  periodGroupName: string;
  pointName: string;
  pointList: SurveillanceDetailPoint[];
  desiredValue: number | null;
  upperAlertValue: string[];
  upperAlertRestorationValue: string[];
  lowerAlertValue: string[];
  lowerAlertRestorationValue: string[];
  check: number | null;
};

export type SurveillanceDetailAlertHistory = {
  // base
  alertOutbreakTime: number;
  alertRestorationTime: number | null;
  alertLevelName: string;
  bgcolor: string;
  // demandFlg = 0
  alertTypeName: string;
  // demandFlg = 1
  demandAnticipationValue: number | null;
  alertValue: number | null;
};

export type SurveillanceDetailSettings = {
  // base
  check: number;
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
};
