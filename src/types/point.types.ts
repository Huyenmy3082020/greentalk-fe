export type PointType = {
  pointTypeId: number;
  pointTypeName: string;
};

export type Point = {
  pointId: string;
  pointName: string;
  pointType: string; // 'unknown' hoặc giá trị khác
  groupId: string;

  // Status information
  pointStatus: [string, string]; // [text, color]
  pointStatusDi1: [string, string]; // [text, color]
  pointStatusDi2: [string, string]; // [text, color]
  pointStatusDo: [string, string]; // [text, color]
  statusControlSettingUrl: string | null;

  // Values
  pulseValue: string;
  pulseDeviceValue: string;
  analogValue: string;
  analogControlSettingUrl: string | null;

  // Lock and secession
  operationLock: [string]; // Array với phần tử đầu là giá trị hiển thị
  pointSecession: [string]; // Array với phần tử đầu là giá trị hiển thị

  // Alert
  alert: [string, string, string]; // [text, textColor, backgroundColor]

  // Timestamp
  lastUpdate: string;
};

export type FilterPoint = {
  groupId: Point["groupId"];
  status: string;
  pointType: Point["pointType"][];
  alert: string[];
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
