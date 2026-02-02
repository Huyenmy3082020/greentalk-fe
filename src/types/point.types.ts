import type { ApiListData } from "./api.types";

export type PointType = {
  pointTypeId: number;
  pointTypeName: string;
};

export type FilterPoint = {
  keyword: string;
  groupId: string;
  typeList: string[];
  pointStatus: string;
  alertList: string[];
};

export type PulsePoint = {
  pointId: number;
  unitId: number;
  pulseValueMax: number;
  pointSignificantDigits: string;
  roundingId: number;
  dataRequestInterval: number;
  dataCalculationInterval: number;
  pointName: string;
};

export type AnalogPoint = {
  pointId: number;
  pointSignificantDigits: string;
  unitId: number;
  roundingId: number;
  dataRequestInterval: number;
  dataCalculationInterval: number;
  pointName: string;
};

export interface PointCellDisplay {
  text?: string;
  color?: string | null;
  backColor?: string | null;
}

export interface PointStatusValue {
  value: number | null;
  color: string;
  backColor: string | null;
}
export interface PointOperationLock {
  pointOperationLock: number | null;
  color: string;
}

export interface PointSecession {
  pointSecession: number | null;
  color: string;
}
export const PointType = {
  PI: "Pi",
  AI: "Ai",
  AO: "Ao",
  DI: "Di",
  DO: "Do",
  iDI: "iDi",
  AI_ENUM: "Ai (Enum)",
  AO_ENUM: "Ao (Enum)",
};

export interface PointAlertInfo {
  alert: number | null;
  fontColor: string;
  backColor: string;
}
export type PointTypes = (typeof PointType)[keyof typeof PointType];

export interface PointListPage {
  pointId: number;
  pointName: string;
  pointType: string;

  // Status
  pointStatus: PointStatusValue;
  pointStatusDi1: PointStatusValue;
  pointStatusDi2: PointStatusValue;
  pointStatusDo: PointStatusValue;

  // Values
  pulseValue: number | null;
  pulseDeviceValue: string;
  analogValue: number | null;

  // Control / State
  operationLock: PointOperationLock;
  pointSecession: PointSecession;

  // Alert
  alert: PointAlertInfo;
  alertColor: string | null;
  pointDummy: string;

  // Other
  lastUpdate: string | null;
}
export type PointListPageResponse = ApiListData<PointListPage>;
