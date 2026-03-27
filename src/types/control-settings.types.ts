/** Control settings mode constant values */
export const ControlSettingsModeValue = {
  BATCH: "0",
  INDIVIDUAL: "1",
} as const;

/** Control settings mode type */
export type ControlSettingsMode =
  (typeof ControlSettingsModeValue)[keyof typeof ControlSettingsModeValue];

export const ControlSettingsPointResult = {
  FAILED: "0",
  SUCCESS: "1",
};
export type ControlSettingsPointResultType =
  (typeof ControlSettingsPointResult)[keyof typeof ControlSettingsPointResult];

/** Control settings table row */
export interface PointControlSettings {
  pointId: string;
  poitnIdForDisp: string; // NOTE: typo is intentional (legacy)
  pointTypeName: string; // "Ao" | "Ao(Enum)" | "Do"
  pointName: string;
  currentValueId: number;
  currentValueName: string;
  settingValueId: number;
  settingValueName: string;
  unitName: string;
  result: ControlSettingsPointResultType;
  detail: string;
  significantL: string;
  significantR: string;
  aoEnumItems: { selectValue: string; selectName: string }[] | null;
  canControl: boolean;
}

/** Per-point entry in the batch control request */
export interface ControlSettingBatchPointItem {
  execMode: string; // "chkValidate" | "write"
  pointId: number;
  pointTypeName: string;
  settingValue: string;
  significantL: string;
  significantR: string;
  value: string; // kValue
}

/** Request body for PUT /control-setting/batch-control */
export interface ControlExecutionRequest {
  pointSettingList: ControlSettingBatchPointItem[];
  controlType: number; // 0=batch, 1=individual
  pointTypeName: string; // for batch: "Ao"|"Do"; for individual: ""
  batchSettingValue: string;
  batchSignificantL: string;
  batchSignificantR: string;
  batchValue: string;
}

/** Per-point result returned by the batch control API */
export interface BatchControlPointResult {
  controlResult: string; // 0 error |  1 success
  pointDetail: string; // col8
  pointId: number;
  pointResult: string; // col 7
}

export type ControlSettingSearchParams = {
  groupId?: string;
  pointType?: string;
  pointTypeName?: string;
  unitId?: string;
  unitName?: string;
};

export type GetControlSettingsPointTypeParams = {
  mode: string;
};

export type ControlSettingsPointType = {
  pointTypeId: number;
  pointTypeName: string;
};

export type GetControlSettingsUnitParams = {
  groupId?: string;
  pointType?: string;
};

export type ControlSettingsUnit = {
  unitId: number;
  unitName: string;
};

export type OverallResultStatus = "success" | "failure" | "partial" | "";

export interface OverallResult {
  successCount: number;
  total: number;
  status: OverallResultStatus;
}

export interface BatchData {
  pointTypeName: string;
  batchAoValue: string;
  batchDoValue: string;
  batchUnitName: string; // resolved unit NAME (e.g. "°C"), NOT unit ID
}

export interface BuildPayloadParams {
  execMode: "chkValidate" | "write";
  mode: ControlSettingsMode;
  checkedRows: PointControlSettings[];
  settingValues: Record<string, string>;
  batchData: BatchData;
}

export interface ValidateCheckedRowsParams {
  mode: ControlSettingsMode;
  checkedRows: PointControlSettings[];
  settingValues: Record<string, string>;
  batchAoValue: string;
}

export interface ValidationResult {
  isValid: boolean;
  /** Global error message (shown as notification) */
  globalError?: string;
  /** Per-field errors: pointId → error message */
  fieldErrors: Record<string, string>;
}
