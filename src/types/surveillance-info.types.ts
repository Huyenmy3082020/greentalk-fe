export type SurveillanceInfoListParams = {
  keyword: string;
  group: string;
  typeList: number[];
};

export type SurveillancePoint = {
  surveillanceId: number;
  pointId: number;
  name: string;
  authFlag: number;
};

export type SurveillanceControlInfo = {
  name: string;
  periodGroupId: number;
  type: number;
  surveillPointList: SurveillancePoint[];
};

export type SurveillanceInfo = {
  delPointName: string;
  delete: number;
  id: string;
  name: string;
  pointTypeName: string;
  surveillanceControlInfoList: SurveillanceControlInfo[];
};

export const SurveillanceInfoAlertMode = {
  DEMAND: "demand",
  NORMAL: "normal",
};
export type SurveillanceInfoAlertModeType =
  (typeof SurveillanceInfoAlertMode)[keyof typeof SurveillanceInfoAlertMode];

export type SurveillanceInfoAlertHistory = {
  alertOutbreakTime: string;
  alertTypeName: string;
  alertLevelName: string;
  alertRestorationTime: string;
  demandAnticipationValue: string;
  alertValue: string;
};

export type SurveillanceSettings = {
  surveillanceId: string | number;
  periodGroupId: string | number;
  periodGroupName: string;
};
