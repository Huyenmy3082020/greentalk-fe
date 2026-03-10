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
  desiredValue: number;
};

export type SurveillanceDetail = {
  message: string;
  demandFlg: number;
  analogFlg: number;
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
