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
  AI_ENUM: "Ai(Enum)",
  AO_ENUM: "Ao(Enum)",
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
export type AoEnumItem = {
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

  aoEnumItems: AoEnumItem[];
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
export type PointDetail = {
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

  alertInfo: AlertInfo;

  pointLock: number | null;
  pointSecession: number | null;

  maxGenerateValue: number | null;
  minGenerateValue: number | null;
  maxRestoreValue: number | null;
  minRestoreValue: number | null;

  alertLevel1: number | null;
  alertLevel2: number | null;
  alertLevel3: number | null;
  alertLevel4: number | null;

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

export type AlertInfo = {
  alert: number;
  fontColor: string;
  backColor: string;
};

export type PointStatus = {
  value: number | null;
  color: string;
  backColor: string | null;
};
export type PointListDetailQueryProps = {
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
  pointLock: unknown | null;
  pointSecession: number | null;

  di1: number | null;
  di2: number | null;

  idi1: number | null;
  idi2: number | null;
  idi3: number | null;

  do: number | null;
};
export type PointAlarmSettings = {
  currentAlert: number;
  surveillanceNameList: PointSurveillance[] | null;

  upperGenerate: number | null;
  upperRestore: number | null;
  lowerGenerate: number | null;
  lowerRestore: number | null;

  level1: number | null;
  level2: number | null;
  level3: number | null;
  level4: number | null;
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
  dataDate: string;
  lastUpdate: number;
  pulseValueHour: number;
};
export type PointSurveillance = {
  id: number;
  name: string;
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
