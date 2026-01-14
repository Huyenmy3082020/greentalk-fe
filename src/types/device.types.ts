export type Device = {
  deviceId: string;
  deviceName: string;
  deviceMakerName: string;
  deviceProductName: string;
};

export type DeviceData = {
  value: string;
  label: string;
  deviceDataId: string;
  deviceDataName: string;
  pointType: string;
  unitName: string;
  deviceIntegerNumber: number;
  deviceDecimalNumber: number;
};
export type DeviceList = {
  deviceId: string;
  deviceName: string;
  makerName: string;
  deviceProductName: string;
  deviceSetting?: string;
  deviceParentName?: string;
  deviceSettingSize: number;
  pointSettingSize: number;
};

export type UpsertDevice = {
  deviceId?: string;

  deviceName: string;

  deviceMakerId: string;
  deviceMakerName: string;

  deviceTypeId: string;
  deviceTypeName: string;

  deviceInfoId: string;
  deviceProductName: string;

  deviceParentId?: string;
  deviceParentName?: string;

  deviceIpaddressFlag: 0 | 1;

  requestInterval?: number;
  startingMinute?: number;
  startingSecond?: number;

  ctRating?: number;
  deviceDataId?: string;

  acquisitionYear?: number;
  acquisitionMonth?: number;
  acquisitionDay?: number;
};
