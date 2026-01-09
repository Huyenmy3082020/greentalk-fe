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
  id?: string;
  pointName: string; // ポイント名称
  type: PointType; // 種類
  operationStatus: OperationStatus; // 動作状態
  measuredValue?: number | null; // 計測値
  measuredValueWithUnit?: string; // 計測値／設定値 (ex: "45.0 [Hz]")
  controlLock?: boolean | null; // 操作ロック
  deviceRecognition?: string | null; // 機器認識
  alarm?: string | null; // 警報
  lastUpdatedAt: string; // 最新データ取得日時 (ISO string)
  weighing: string; // 計量値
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

export type FilterPoint = {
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
