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
