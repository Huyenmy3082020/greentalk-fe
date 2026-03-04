import type { ApiResponse } from "./api.types";

export type SurveillanceInfoListRequest = {
  keyword: string;
  group: string;
  typeList: number[];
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

export type SurveillanceInfoDeleteResponse = ApiResponse<void>;
