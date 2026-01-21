import type { ApiListData } from "./api.types";

export type Device = {
  deviceId: number;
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
  deviceId: number;
  deviceName: string;
  updateDate: string;
  deviceProductName: string;
  deviceModelNumber: string;
  deviceMakerName: string;
  deviceSetting1?: string;
  deviceSetting2?: string;
  deviceSetting3?: string;
  deviceParentName?: string;
  deviceSettingSize: string;
  pointSettingSize: string;
};
export interface DeviceFilterQuery {
  deviceName: string;
  deviceMakerId: number[];
}

export type UpsertDevice = {
  deviceId?: number;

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
export type DeviceMaker = {
  deviceMakerId: number;
  companyName: string;
  notes?: string | null;
  registTime: string;
  updateTime: string;
};
export type DeviceRequestDelete = {
  deviceId: number;
  updateTime: string;
};
export type DeviceListResponse = ApiListData<DeviceList>;
export type DeviceMakerListResponse = ApiListData<DeviceMaker>;
