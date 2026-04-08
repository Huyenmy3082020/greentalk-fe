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
  deviceType?: string;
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

/** POST /devices/save — Sampling configuration */
export interface DeviceSampling {
  enabled: boolean;
  requestInterval: number;
  startingMinute: number;
  startingSecond: number;
}

/** POST /devices/save — Dynamic property item */
export interface DevicePropertyItem {
  propertyId: number;
  value: string;
}

/** POST /devices/save — Request body (upsert) */
export interface DeviceSaveRequest {
  deviceId: number | null;
  deviceInfoId: number | null;
  parentDeviceId: number | null;
  deviceName: string;
  serialNumber?: string;
  acquisitionDate?: string;
  sampling?: DeviceSampling;
  ctRating?: number;
  properties: DevicePropertyItem[];
}

/** GET /devices/get-device-type — Response item */
export interface DeviceType {
  deviceTypeId: number;
  deviceTypeName: string;
  registTime: string;
  updateTime: string;
}

/** GET /devices/get-device-info (by dtid) — Response item */
export interface DeviceInfoByType {
  deviceInfoId: number;
  deviceTypeId: number;
  deviceMakerId: number;
  deviceProductName: string;
  deviceModelNumber: string;
  deviceFeed: string;
  deviceRegistPointCount: number;
  deviceIpaddressFlag: string;
  dataRequestInterval: number;
  protocolId: number;
  dataMax: number;
  scaleValue: number;
  notes: string;
}
export const SETTING_TYPE_DEVICE = {
  SELECT: "select",
  INPUT: "text",
} as const;

export type SettingTypeDevice = (typeof SETTING_TYPE_DEVICE)[keyof typeof SETTING_TYPE_DEVICE];

/** GET /devices/get-device-setting (by diid) — Response item */
export interface DeviceSettingItem {
  devicePropertyId: number;
  devicePropertyName: string;
  devicePropertyValueDigits: string;
  devicePropertyValue: string;
  devicePropertyValueReg: string;
  devicePropertyValueBase: number;
  registTime: string;
  type: SettingTypeDevice;
  updateTime: string;
  valueReg: string | null;
  valueSel: string | null;
}

/** GET /devices/get-parent-devices (by diid) — Response item */
export interface DeviceParent {
  deviceId: number;
  deviceInfoId: number | null;
  deviceParentId: number | null;
  deviceSerialNumber: string | null;
  deviceAcquisitionDate: string | null;
  deviceMaintenancePeriod: string | null;
  notes: string | null;
  registTime: string | null;
  updateTime: string | null;
}

/** GET /devices/get-ct-ratting (by diid) — Response item */
export interface DeviceCtRating {
  deviceInfoId: number;
  deviceDataId: number;
  ctRating: number;
  scaleId: number;
  scaleMValue: number;
  unitId: number;
  dataTypeNumber: number;
  pulseValueMax: number | null;
  pointSignificantDigits: string;
  registTime: string;
  updateTime: string;
}

/** GET /devices/get-sampling-time (by diid) — Response object */
export interface DeviceSamplingTime {
  enabled: boolean;
  requestInterval: number;
  startingMinute: number;
  startingSecond: number;
}

/** Params types for new endpoints */
export interface DeviceTypeParams {
  dmid: number;
}

export interface DeviceInfoByTypeParams {
  dmid: number;
  dtid: number;
}

export interface DeviceSettingParams {
  diid: number;
}

export interface DeviceParentParams {
  diid: number;
}

export interface DeviceCtRatingParams {
  diid: number;
}

export interface DeviceSamplingTimeParams {
  diid: number;
}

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
export type DeviceSaveResponse = {
  deviceId: number;
};
export type DeviceListResponse = ApiListData<Device> & {
  total: number;
};
export type DeviceMakerListResponse = ApiListData<DeviceMaker>;

/** State passed to Device Result Screen via location.state */
export interface DeviceResultState {
  isEditMode: boolean;
  deviceId: number | null;
  deviceName: string;
  makerName: string;
  deviceTypeName: string;
  productName: string;
  ctSetting: string;
  settingItems: string[];
  parentDeviceName: string;
  serialNumber: string;
  purchaseDate: string;
}

export interface DeviceDetailResponse {
  deviceId: number;
  deviceInfoId: number;
  deviceParentId: number | null;
  deviceSerialNumber: string;
  deviceAcquisitionDate: string | null;
  deviceName: string;
  updateTime: string;

  ctValueList: unknown[];
  device: Record<string, unknown> | null;
  deviceInfo: Record<string, unknown> | null;
  deviceDataScaleList: unknown[] | null;
  devicePropertyValueList: Record<string, unknown>[];
  ie3PointsetTreeList: unknown[];
  sampling: Record<string, unknown> | null;
}
