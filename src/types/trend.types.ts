export interface TrendQueryParams {
  pointIdList: number[];
  toDate: string;
  groupId: number;
}

// 1. Định nghĩa cho từng điểm dữ liệu chi tiết (trong mảng listPoint/listPointNA)
export interface DataPoint {
  time: string; // Ví dụ: "2026-02-12 15:00:00.0"
  value: number; // Ví dụ: 40.0
}

// 2. Định nghĩa cho từng thiết bị/cảm biến (phần tử trong listPointData)
export interface PointData {
  pointId: number;
  pointName: string;
  unitId: number;
  unitName: string;
  color: string | null;
  lastDataDate: number; // Timestamp (milliseconds)
  lastFileDate: number; // Timestamp (milliseconds)
  lastValue: string; // Lưu ý: Trong JSON giá trị này là chuỗi ("400.0")
  countMax: number;
  readFileFlg: number; // Có thể là flag 0 hoặc 1
  oldFileFlg: number; // Có thể là flag 0 hoặc 1
  listPoint: DataPoint[];
  listPointNA: DataPoint[]; // Dường như là dữ liệu dự phòng hoặc chưa được xác thực
}

// 3. Định nghĩa cho Object gốc (Root)
export interface TrendResponse {
  lastDate: string;
  nowTimeTo: string;
  limitRange: number | null; // Giá trị là null trong JSON, có thể là number
  dataDateFrom: string | null; // Giá trị là null trong JSON, có thể là string (date)
  dataDateTo: string | null; // Giá trị là null trong JSON, có thể là string (date)
  arrayOldCycleTxt: string[]; // Mảng các khoảng thời gian (VD: "12:00 - 15:00")
  arrayOldCycleVal: string[]; // Mảng các mốc thời gian cụ thể
  listPointData: PointData[];
}
