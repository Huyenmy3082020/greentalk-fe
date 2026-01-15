import type { ApiListData } from "./api.types";
import type { PointStatusType } from "./point.types";

export type PointInfo = {
  pointId: number;
  pointName: string;
  pointType: string;
  unitName: string;
  deviceTypeName: string;
  surveillanceSetting: string;
  calcPriority: string;
  pointUpdateDate: number;
  surveillanceUpdateDate: number;
};

export type PointInfoListStatistics = {
  lastUpdate: string;
  pointLength: number;
  demandPointLength: number;
  devicePointLength: number;
  softPointLength: number;
};

export type PointInfoListResponse = ApiListData<PointInfo, PointInfoListStatistics>;

export type PointInfoListRequest = {
  keyword: string;
  group: string;
  typeList: number[];
  unitIds: number[];
};

export interface PointInfoUpsertPayload {
  name: string;
  type: string;
  unit: string;
  device: string;
  demand: string;
  groupId: string;
}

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
export interface DevicePointInfo extends BasePointInfo {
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

export interface CalcPointInfo {
  pointId: string; // ID của point thành phần
  sign: "1" | "-1"; // Dấu của hệ số
  coefficient: number; // Giá trị hệ số
}

// 2. Loại Point tính toán (Soft Point)
export interface SoftPointInfo extends BasePointInfo {
  pointStatusType: "1"; //
  dataTypeNumber: string; //
  functionType: string; //
  functionVariableNumber: number; //
  pointType: string; // Loại point kết quả
  calcInterval: string; // Chu kỳ tính toán
  samplingFlag: boolean; // Cờ lấy mẫu
  startingMinute?: string; //
  startingSecond?: string; //
  calcPoints: CalcPointInfo[]; //
}

// 3. Loại Point từ PLC hoặc IEEE
export interface PlcIeeePointInfo extends BasePointInfo {
  pointStatusType: "2" | "3"; //
  plcPointType: string; //
  eventMessages: string[]; // Danh sách tin nhắn cảnh báo
}

// Type tổng hợp
export type PointInfoDetail = DevicePointInfo | SoftPointInfo | PlcIeeePointInfo;
