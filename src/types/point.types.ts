export type PointType = "Ai" | "Do" | "Pi" | "Ao";

export type PointStatusType = "0" | "1" | "2" | "3"; // 0: Device, 1: Soft, 2: PLC, 3: IEEE

export interface AlertConfig {
  eventMessages: string[];
}

export interface CalcPoint {
  pointId: string; // ID của point thành phần
  sign: "1" | "-1"; // Dấu của hệ số
  coefficient: number; // Giá trị hệ số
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

export type PointInfo = {
  id: number; // ポイントID
  name: string; // ポイント名称
  type: string; // ポイント種別
  unit: string; // 単位
  device: string; // デバイス／PCL情報
  demand: string; // 計算順序
  isSelected?: boolean;
  groupId: string;
};

export interface PointInfoUpsertPayload {
  name: string;
  type: string;
  unit: string;
  device: string;
  demand: string;
  groupId: string;
}

export type FilterPointInfo = {
  groupId: PointInfo["groupId"];
  type: PointInfo["type"][];
  unit: PointInfo["unit"][];
};

export interface BasePointInfo {
  pointId?: string; // Trống nếu là tạo mới
  pointName: string; // Tên điểm (đã bổ sung)
  pointStatusType: PointStatusType; //
  unitId: string; //
  unitName?: string; // Tên đơn vị hiển thị
  updateFlag: "0" | "1"; // Cờ phân biệt Create/Update

  // Các thông số hiển thị số thực
  deviceIntegerNumber: number; //
  deviceDecimalNumber: number; //

  // Trường bổ sung từ logic UI
  calcOrder?: number; // Thứ tự tính toán (đã bổ sung từ textboxCheck)
}

// 1. Loại Point từ Thiết bị (Device)
export interface DevicePoint extends BasePointInfo {
  pointStatusType: "0"; //
  deviceId: string; //
  deviceInfoId: string; //
  deviceDataId: string; //
  pointSignalType: string; // DI, DO, AI, PI...

  // Cấu hình Xung/Tỷ lệ (Bổ sung từ logic hiển thị pulseArea)
  pulseRate?: number; // Tỷ lệ xung
  pulseMaxValueCheck?: boolean; // Checkbox có dùng giá trị Max không
  pulseMaxValue?: number; // Giá trị xung cực đại
}

// 2. Loại Point tính toán (Soft Point)
export interface SoftPoint extends BasePointInfo {
  pointStatusType: "1"; //
  dataTypeNumber: string; //
  functionType: string; //
  functionVariableNumber: number; //
  pointType: string; // Loại point kết quả
  calcInterval: string; // Chu kỳ tính toán
  samplingFlag: boolean; // Cờ lấy mẫu
  startingMinute?: string; //
  startingSecond?: string; //
  calcPoints: CalcPoint[]; //
}

// 3. Loại Point từ PLC hoặc IEEE
export interface PlcIeeePoint extends BasePointInfo {
  pointStatusType: "2" | "3"; //
  plcPointType: string; //
  eventMessages: string[]; // Danh sách tin nhắn cảnh báo
}

// Type tổng hợp
export type PointDetail = DevicePoint | SoftPoint | PlcIeeePoint;
