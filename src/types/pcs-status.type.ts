export type BitIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15;

export type PcsRawValue = string | number | null | undefined;

export interface PcsDeviceItem {
  selectValue: string;
  selectName: string;
  selected?: string | boolean;
}

export type pcsDeviceResponse = PcsDeviceItem[];

export interface pcsStatusResponsive {
  pcsStatus: Record<string, PcsRawValue>;
}

export interface pcStatusSearchResponsive {
  pcsData: Record<string, TabItem[]>;
}
export type pcsStatusParams = {
  pointIds: number[];
};
export type pcStatusSearchParams = {
  deviceId: string;
};
export interface TabItem {
  pointId: string | null;
  pointName: string;
  deviceDataId: string;

  bitErrorName0: string | null;
  bitErrorName1: string | null;
  bitErrorName2: string | null;
  bitErrorName3: string | null;
  bitErrorName4: string | null;
  bitErrorName5: string | null;
  bitErrorName6: string | null;
  bitErrorName7: string | null;
  bitErrorName8: string | null;
  bitErrorName9: string | null;
  bitErrorName10: string | null;
  bitErrorName11: string | null;
  bitErrorName12: string | null;
  bitErrorName13: string | null;
  bitErrorName14: string | null;
  bitErrorName15: string | null;

  bitErrorFlg0: string | null;
  bitErrorFlg1: string | null;
  bitErrorFlg2: string | null;
  bitErrorFlg3: string | null;
  bitErrorFlg4: string | null;
  bitErrorFlg5: string | null;
  bitErrorFlg6: string | null;
  bitErrorFlg7: string | null;
  bitErrorFlg8: string | null;
  bitErrorFlg9: string | null;
  bitErrorFlg10: string | null;
  bitErrorFlg11: string | null;
  bitErrorFlg12: string | null;
  bitErrorFlg13: string | null;
  bitErrorFlg14: string | null;
  bitErrorFlg15: string | null;
}

export interface NormalizedPoint {
  pointId: string | null;
  pointName: string;
  deviceDataId: string;
  bitErrorNames: Array<string | null>;
  bitErrorFlgs: Array<string | null>;
}

export type PcsNormalizedData = Record<string, NormalizedPoint[]>;
export type PcsStatusMap = Record<string, PcsRawValue>;

export interface HoveredBit {
  name: string;
  colorBg: string;
}

export const PointStatePCSValue = {
  IDLE: "idle",
  COMM_ERROR: "comm-error",
  ALERT: "alert",
  OK: "ok",
} as const;
export type PointStatePCSType = (typeof PointStatePCSValue)[keyof typeof PointStatePCSValue];

export const TabBadgeValue = {
  ERROR: "error",
  ALERT: "alert",
} as const;
export type TabBadgeType = (typeof TabBadgeValue)[keyof typeof TabBadgeValue] | null;
