/** Control settings mode constant values */
export const ControlSettingsModeValue = {
  BATCH: "batch",
  INDIVIDUAL: "individual",
} as const;

/** Control settings mode type */
export type ControlSettingsMode =
  (typeof ControlSettingsModeValue)[keyof typeof ControlSettingsModeValue];

/** Control settings table row interface */
export interface ControlSettingsRow {
  pointType: string;
  pointId: string;
  pointName: string;
  currentValue: string;
  settingValue: string;
  controlResult: string;
  remarks: string;
}
