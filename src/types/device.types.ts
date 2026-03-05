import type { ApiListData } from "./api.types";
import type { PointTypeFields } from "./point-info.types";
import type { ASelectOption } from "@/components/atoms/a-select/a-select.types";

export type Device = {
  deviceId: number;
  deviceName: string;
  updateDate: string;
  deviceProductName: string;
  deviceModelNumber: string;
  deviceMakerName: string;
  deviceSetting1: string;
  deviceSetting2: string;
  deviceSetting3: string;
  deviceParentName: string;
  pointSettingSize: string;
  deviceSettingSize: number;
};

export type DeviceInfo = {
  deviceId: number;
  deviceName: string;
  deviceInfoId: number;
  updateTime: string;
  deviceProductName: string;
  deviceModelNumber: string;
  deviceMakerName: string;
  devicePropertyId: number;
  devicePropertyName: string;
  devicePropertyValue: string;
  devicePropertyValueReg: string;
  devicePropertyValueBase: number;
  ie3PointId: string;
  deviceParentId: number;
  deviceParentName: string;
};

export interface DeviceData extends PointTypeFields {
  deviceInfoId: number;
  deviceDataId: number;
  deviceDataName: string;
  pointTypeName: string;
  dataTypeNumber: number;
  unitId: number;
  pointSignificantDigits: string | null;
  pulseValueMax: number;
  notes: string;
  registTime: string;
  updateTime: string;
  status: number;
  bit: string;
}

export interface DeviceDataOption extends ASelectOption<DeviceData> {
  _bitString: string;
  _status: number;
}

export type DeviceDataParams = {
  deviceInfoId: number;
};

export type DeviceDataResponse = {
  deviceData: DeviceData[];
  status: number[];
};

export type DeviceDataBase = {
  scaleId: number;
  scaleMValue: number;
  unitId: number;
  dataTypeNumber: number;
  pulseValueMax: number;
  pointSignificantDigits: string;
  registTime: string;
  updateTime: string;
  unitName: string;
  pointTypeName: string;
  pointTypeDi1: string;
  pointTypeDi2: string;
  pointTypeIdi1: string;
  pointTypeIdi2: string;
  pointTypeIdi3: string;
  pointTypeDo: string;
  pointTypeAi: string;
  pointTypeAo: string;
  pointTypeAiEnum: string;
  pointTypeAoEnum: string;
  pointTypePi: string;
};

export type DeviceDataBaseParams = {
  deviceId: number;
  deviceInfoId: number;
  deviceDataId?: number;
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
export type DeviceListResponse = ApiListData<Device>;
export type DeviceMakerListResponse = ApiListData<DeviceMaker>;
