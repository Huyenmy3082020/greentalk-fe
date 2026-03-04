import type { ApiResponse } from "./api.types";

export type SurveillanceInfoListRequest = {
  keyword: string;
  group: string;
  typeList: number[];
};

export type SurveillanceInfoDetailRequest = {
  pointId: number;
};

export type SurveillanceInfoAlertHistoryRequest = {
  surveillanceId: string;
};

export type SurveillanceInfoDeletePeriodGroupRequest = {
  pointId: number;
  periodGroupId: number;
};

export interface SurveillanceInfoControlPointRaw {
  pointid: number | null;
  name: string | null;
  authflag: number | null;
}

export interface SurveillanceInfoControlGroupRaw {
  periodGroupId: number | null;
  name: string | null;
  surveillPointList: SurveillanceInfoControlPointRaw[] | null;
}

export interface SurveillanceInfoRaw {
  id: number | null;
  kind: string | null;
  name: string | null;
  delete: number | null;
  delpointname: string | null;
  surveillanceControlInfoList: SurveillanceInfoControlGroupRaw[] | null;
}

export interface SurveillanceInfoControlPoint {
  pointId: number;
  pointName: string;
  canAccessControlDetail: boolean;
}

export interface SurveillanceInfoControlGroup {
  periodGroupId: number;
  surveillanceName: string;
  controlPoints: SurveillanceInfoControlPoint[];
}

export interface SurveillanceInfo {
  pointId: number;
  pointKind: string;
  pointName: string;
  canDelete: boolean;
  denyDeletePointNames: string[];
  surveillanceControls: SurveillanceInfoControlGroup[];
}

export interface SurveillanceInfoListResponse {
  content: SurveillanceInfoRaw[];
}

export interface SurveillanceInfoDetailRawPoint {
  pointId: number | null;
  pointName: string | null;
  userCheck: number | null;
}

export interface SurveillanceInfoDetailRawRow {
  surveillanceId: string | null;
  surveillanceType: number[] | null;
  surveillanceTypeName: string | null;
  periodGroupId: number | null;
  periodGroupName: string | null;
  pointList: SurveillanceInfoDetailRawPoint[] | null;
  desiredValue: string | number | null;
  upperAlertValue: (string | null)[] | null;
  upperAlertRestorationValue: (string | null)[] | null;
  lowerAlertValue: (string | null)[] | null;
  lowerAlertRestorationValue: (string | null)[] | null;
  check: number | null;
}

export interface SurveillanceInfoDetailRawResponse {
  pointId: number | null;
  pointName: string | null;
  deviceName: string | null;
  measureType: string | null;
  demandFlg: number | null;
  analogFlg: number | null;
  demandCount: number | null;
  hideSurveillanceId: string | null;
  hidePeriodGroupId: number | null;
  hidePeriodGroupName: string | null;
  surveillanceInfoDetailBeanList: SurveillanceInfoDetailRawRow[] | null;
}

export interface SurveillanceInfoAlertHistoryRaw {
  alertOutbreakTime: string | number | null;
  alertTypeName: string | null;
  alertLevelName: string | null;
  alertRestorationTime: string | number | null;
  demandAnticipationValue: string | null;
  alertValue: string | null;
  bgcolor: string | null;
}

export interface SurveillanceInfoAlertHistoryRawResponse {
  ngReason?: string | null;
  data?: SurveillanceInfoAlertHistoryRaw[] | null;
  content?: SurveillanceInfoAlertHistoryRaw[] | null;
}

export type SurveillanceInfoDetailMode = "demand" | "analog" | "schedule_cycle";

export interface SurveillanceInfoDetailPoint {
  pointId: number;
  pointName: string;
  canAccessControlDetail: boolean;
}

export interface SurveillanceInfoDetailRow {
  periodGroupId: number;
  periodGroupName: string;
  surveillanceTypeName: string;
  surveillanceIds: number[];
  desiredValue: string;
  upperAlertValue: string[];
  upperAlertRestorationValue: string[];
  lowerAlertValue: string[];
  lowerAlertRestorationValue: string[];
  controlPoints: SurveillanceInfoDetailPoint[];
}

export interface SurveillanceInfoDetail {
  pointId: number;
  pointName: string;
  deviceName: string;
  measureType: string;
  mode: SurveillanceInfoDetailMode;
  selectedPeriodGroupId: number | null;
  rows: SurveillanceInfoDetailRow[];
}

export interface SurveillanceInfoAlertHistory {
  alertOutbreakTime: string | number | null;
  alertTypeName: string;
  alertLevelName: string;
  alertRestorationTime: string | number | null;
  demandAnticipationValue: string;
  alertValue: string;
  backgroundColor: string;
}

export type SurveillanceInfoDeleteResponse = ApiResponse<void>;
