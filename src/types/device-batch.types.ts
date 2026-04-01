export const DevicePointStatus = {
  NORMAL: "0",
  LEAVING: "1",
} as const;
export type DevicePointStatusType = (typeof DevicePointStatus)[keyof typeof DevicePointStatus];

export const DevicePointPattern = {
  DEVICE_DATA_NAME: "1",
  SERIAL_NUMBER: "2",
  NO_INITIAL: "3",
} as const;
export type DevicePointPatternType = (typeof DevicePointPattern)[keyof typeof DevicePointPattern];

export type DevicePointBatch = {
  deviceDataId: number;
  deviceDataName: string;
  pointStatus: DevicePointStatusType;
  pointId: number | null;
  pointName: string;
  pointType: string;
  unit: string | null;
  integral: string;
  fractional: string;
};

export type DevicePointBatchTab = {
  tabName: string;
  points: DevicePointBatch[];
};

export type DevicePointBatchData = {
  deviceId: number;
  deviceInfoId: number;
  deviceName: string;
  deviceMakerName: string;
  deviceType: string;
  deviceProduceName: string;
  tabs: DevicePointBatchTab[];
};

export type DevicePointBatchRow = {
  pointName: string;
  pointStatus: DevicePointStatusType; // 0 = 正常, 1 = 離脱
  integral: string;
  fractional: string;
  /** Only applicable when pointId is null (new row) */
  makeChecked: boolean;
  /** Only applicable when pointId is not null (existing row) */
  updateChecked: boolean;
  /** Only applicable when pointId is not null (existing row) */
  deleteChecked: boolean;
};

export type DevicePointBatchRowMap = Record<number, DevicePointBatchRow>;

export type DevicePointBatchFormPoint = DevicePointBatchRow & {
  /** Used as key for indexMap lookup */
  deviceDataId: number;
  /** null = new row (makeChecked), non-null = existing row (updateChecked/deleteChecked) */
  pointId: number | null;
  /** Used to conditionally validate integral/fractional (only Ai, Ao, Pi) */
  pointType: string;
};

export type DevicePointBatchFormValues = {
  points: DevicePointBatchFormPoint[];
};

export type DevicePointsEditRequest = {
  deviceId: number;
  dataList: {
    pointId: number | null;
    pointName: string;
    pointStatus: string;
    deviceDataId: number;
    integral: string;
    fractional: string;
  }[];
  deleteIdList: (number | null)[];
};
