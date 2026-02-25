import type { ApiListData } from "./api.types";

export type PointType = {
  pointTypeId: number;
  pointTypeName: string;
};

export type PointListQueryParams = {
  keyword: string;
  groupId: string;
  typeList: string[];
  pointStatus: string;
  alertList: string[];
};

export type PointPulse = {
  pointId: number;
  unitId: number;
  pulseValueMax: number;
  pointSignificantDigits: string;
  roundingId: number;
  dataRequestInterval: number;
  dataCalculationInterval: number;
  pointName: string;
};

export type PointAnalog = {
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
  AI_ENUM: "Ai(Enum)",
  AO_ENUM: "Ao(Enum)",
  DI_IDI: "Di/iDi",
  DI_DO_IDI: "Di/Do/iDi",
  UNKNOWN: "unknown",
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
  pointTypeName: string;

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
export type PointAoEnumItem = {
  selectValue: string;
  selectName: string;
};

export type PointControlIndividual = {
  pointId: string;
  poitnIdForDisp: string;
  pointTypeName: string;
  pointName: string;

  currentValueId: number;
  currentValueName: string;

  settingValueId: number;
  settingValueName: string;

  unitName: string;
  result: string;
  detail: string;

  isCanControl: string;
  significantL: string;
  significantR: string;

  aoEnumItems: PointAoEnumItem[];
};
export type PointControlIndividualRequest = {
  pointId: number;
};

export type PointUpdateControlIndividualRequest = {
  pointId: number;
  pointTypeName: string;
  settingValue: string | null;
  significantL: string | null;
  significantR: string | null;
  value: string | null;
};

export type PointUpdateControlIndividualResponse = {
  controlResult: string;
  pointResult: string;
  pointDetail: string | null;
  alertMessage: string | null;
  reason: string | null;
};

export type PointListPageResponse = ApiListData<PointListPage>;
export type PointDetailResponse = {
  pointId: number;
  pointName: string;
  pointTypeName: string;
  device: string;
  measureKind: string;

  group1: string | null;
  group2: string | null;

  periodName: string | null;
  isOnSchedule: boolean | null;

  dataType: string | null;
  dataSubType: string | null;
  dataName: string | null;

  dataTitle: string;
  dataUnit: string | null;

  tableData: PointListPage[] | null;
  pulseDataHourly: PointPulseDataHourly[] | null;

  surveillanceNameList: PointSurveillance[] | null;
  dataDate: string[] | null;

  arrayValue: number[] | null;
  arrayTime: string[] | null;
  arrayDataDate: string[] | null;

  alertInfo: PointAlertInfo;

  pointLock: PointOperationLock;
  pointSecession: PointSecession;

  maxGenerateValue: string | null;
  minGenerateValue: string | null;
  maxRestoreValue: string | null;
  minRestoreValue: string | null;

  alertLevel1: string | null;
  alertLevel2: string | null;
  alertLevel3: string | null;
  alertLevel4: string | null;

  pointStatusDi1: PointStatus;
  pointStatusDi2: PointStatus;

  pointStatusIdi1: PointStatus;
  pointStatusIdi2: PointStatus;
  pointStatusIdi3: PointStatus;

  pointStatusDo: PointStatus;

  pulseValue: number | null;
  pulseValueHour: number | null;
  pulseValueDay: number | null;

  analogValue: string | null;
};

export type PointStatus = {
  value: number | null;
  color: string;
  backColor: string | null;
};
export type PointSurveillance = {
  id: number;
  name: string;
};
export type PointDetailQueryParams = {
  pointId: string;
};
export type PointBasicInfo = {
  pointId: number;
  pointName: string;
  device: string;
  measureKind: string;

  group1: string | null;
  group2: string | null;
};
export type PointStatusInfo = {
  pointLock: PointOperationLock;
  pointSecession: PointSecession;

  di1: PointStatus;
  di2: PointStatus;

  idi1: PointStatus;
  idi2: PointStatus;
  idi3: PointStatus;

  do: PointStatus;
};
export type PointAlarmSettings = {
  currentAlert: number | null;
  surveillanceNameList: PointSurveillance[] | null;

  upperGenerate: string | null;
  upperRestore: string | null;
  lowerGenerate: string | null;
  lowerRestore: string | null;

  level1: string | null;
  level2: string | null;
  level3: string | null;
  level4: string | null;
};
export type PointMeasurementInfo = {
  dataTitle: string;
  dataUnit: string | null;

  arrayValue: number[] | null;
  arrayTime: string[] | null;
  arrayDataDate: string[] | null;
  pulseDataHourly: PointPulseDataHourly[] | null;
  pulseValue: number | null;
  pulseValueHour: number | null;
  pulseValueDay: number | null;
  tableData: PointListPage[] | null;
  dataDate: string[] | null;
  analogValue: string | null;
};
export type PointDetailInfo = {
  basicInfo: PointBasicInfo;
  statusInfo: PointStatusInfo;
  alarmSettings: PointAlarmSettings;
  measurementInfo: PointMeasurementInfo;
};

export type PointPulseDataHourly = {
  pointId: number;
  dataDate: string[] | null;
  lastUpdate: number;
  pulseValueHour: number;
};

export const PointView = {
  BAR_CHART: "barchart",
  LINE_CHART: "linechart",
  TABLE_DO_DI: "tableDoDi",
  TABLE_AO_AI: "tableAoAi",
} as const;

export type PointViewType = (typeof PointView)[keyof typeof PointView];
export type PointSettingValue = {
  settingValue: string;
};

export type PointSelectSurvicesQuery = {
  periodGroupId?: string | null;
};
export type PointAlertDetailResponse = {
  maxGenerateValue: string | null;
  minGenerateValue: string | null;
  maxRestoreValue: string | null;
  minRestoreValue: string | null;
  alertId: number | null;
  alertName: string | null;
  alertLevel1: string | null;
  alertLevel2: string | null;
  alertLevel3: string | null;
  alertLevel4: string | null;
  fontColor: string | null;
  backColor: string | null;
};
