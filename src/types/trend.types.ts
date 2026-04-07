export const TrendErrorCode = {
  OLD_FILE: "GC30.message.oldFile",
  INTERNAL_FILE: "internal.file.error",
};
export type TrendErrorCodeType = (typeof TrendErrorCode)[keyof typeof TrendErrorCode];

export interface TrendQueryParams {
  pointIdList: string;
  toDate: string;
  groupId: number | null;
}

/** Điểm dữ liệu chi tiết trong mảng listPoint/listPointNA */
export interface DataPoint {
  time: string;
  value: number | null;
}

/** Thông tin thiết bị/cảm biến trong listPointData */
export interface PointData {
  pointId: number;
  pointName: string;
  unitId: number;
  unitName: string;
  color: string | null;
  lastDataDate: number;
  lastFileDate: number;
  lastValue: string;
  countMax: number;
  readFileFlg: number;
  oldFileFlg: number;
  listPoint: DataPoint[];
  listPointNA: DataPoint[];
}

/** Object gốc trả về từ API trend graph */
export interface TrendResponse {
  lastDate: string;
  nowTimeTo: string;
  limitRange: number | null;
  dataDateFrom: string | null;
  dataDateTo: string | null;
  arrayOldCycleTxt: string[];
  arrayOldCycleVal: string[];
  listPointData: PointData[];
}
