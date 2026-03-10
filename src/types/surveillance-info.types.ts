export type SurveillanceInfoListParams = {
  keyword: string;
  groupId: string;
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
