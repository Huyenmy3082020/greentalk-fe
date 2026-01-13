export type PointType = {
  pointTypeId: number;
  pointTypeName: string;
};

export type PointStatusType = "0" | "1" | "2" | "3"; // 0: Device, 1: Soft, 2: PLC, 3: IEEE

export interface AlertConfig {
  eventMessages: string[];
}

export type OperationStatus =
  | "正常" // Normal
  | "異常" // Error
  | "通信異常" // Communication error
  | "Do:ON"
  | "Do:OFF";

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
