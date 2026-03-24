import type { PeropdBaseFlagType } from "@/components/organisms/o-surveillance-control/o-surveillance-control-default";

// ---- Thứ trong tuần ----
export interface DayOfWeek {
  name: string; // "月", "火", "水"...
  value: string; // "0" = không làm việc, "1" = làm việc
}

// ---- Row data ----
export interface SurveillanceControlRow {
  // ---- Thông tin chung ----
  periodId: number; // 135 (number, không phải string)
  periodBaseFlag: string; // "1" | "0"
  periodTime: string; // "01:00:00 ～ 03:00:00"
  periodStartTime: string; // "1970-01-01 01:00:00.0"
  periodFinishTime: string; // "1970-01-01 03:00:00.0"
  isEdit: string; // "1" | "0"

  // ---- Chỉ có ở Type 1 (Demand) ----
  demandDesiredValue: string | null;

  // ---- alertLevelValue ----
  // [mức][0=phát sinh, 1=phục hồi]
  // Giá trị: "85.0000" hoặc "―" (TEXT_DASH từ server)
  alertLevelValue: [string, string][];

  // ---- alertLevelControls ----
  // [mức][0=phát sinh, 1=phục hồi] → mảng string hiển thị
  // vd: ["テストDo OFF"] hoặc ["なし"]
  alertLevelControls: [string[], string[]][];

  // ---- IDs ----
  ctlSurveillanceId: string[]; // ["326", "327", "", ""]
  ctlSurveillanceIds: [string, string][]; // [["326","326"], ...]

  // ---- Point data — comma-separated strings ----
  ctlPointIds: [string, string][]; // [["13","52"], ...]
  ctlPointNames: [string, string][]; // [["テストDo","積算電力量vanhtest1"], ...]
  ctlPointTypes: [string, string][]; // [["DO","AO"], ...]
  ctlPointValues: [string, string][]; // [["OFF","80.0000V"], ...]
  ctlPointRealTypes: [string, string][]; // [["00000100000","00000001000"], ...]
  ctlPointRealValues: [string, string][]; // [["0","80.0000"], ...]
  ctlPointUnitNames: [string, string][]; // [["","V"], ...]
  ctlPointAuths: [string, string][]; // [["1","1"], ...]
  ctlKeepTimes: [string, string][]; // [["10",""], ...]
  ctlLimitTimes: [string, string][]; // [["10",""], ...]
}

// ---- Response ----
export interface SurveillanceControlResponse {
  // ---- Thông tin chung ----
  pid: string; // "2"
  periodGroupId: string; // "56"
  periodSurveillanceType: string; // "1"
  modeSpecial: string; // "0" | "1"
  peropdBaseFlag: string; // "1" | "0"
  pointName: string; // "P1-P2間電圧"
  periodStart: string | null;
  periodEnd: string | null;
  surveillanceType: number; // 1 | 3

  // ---- Lịch tuần ----
  workDayOfWeeks: DayOfWeek[]; // ngày làm việc
  notWorkDayOfWeeks: DayOfWeek[]; // ngày nghỉ
  dayOfWeeks: DayOfWeek[]; // tất cả các ngày

  // ---- Danh sách theo lịch ----
  workList: SurveillanceControlRow[]; // surveillanceControlList_Work
  notWorkList: SurveillanceControlRow[]; // surveillanceControlList_NotWork
}

// ---- Callback ----
export type OnCellClickSurveillanceControlRow = (
  row: SurveillanceControlRow,
  levelIdx: number,
  typeIdx: number,
  indexData: number,
) => void;

export interface SurveillanceControlPoint {
  ctlSurveilanceId: string; // name="ctlSurveilanceId"
  ctlPointId: string; // name="ctlPointId"
  ctlPointName: string; // name="ctlPointName"
  ctlPointType: string; // name="ctlPointType"
  ctlPointValue: string; // name="ctlPointValue"
  ctlPointRealType: string; // name="ctlPointRealType"
  ctlPointRealValue: string; // name="ctlPointRealValue"
  ctlPointUnitName: string; // name="ctlPointUnitName"
  ctlPointAuth: "0" | "1"; // name="ctlPointAuth"
  ctlKeepTime: string; // name="ctlKeepTime"
  ctlLimitTime: string; // name="ctlLimitTime"
}

export interface SearchPoint {
  id: string; // searchRadio value
  pointId: string; // hdnPointId
  pointName: string; // hdnPointName
  pointType: string; // hdnTypeName  (tên loại)
  pointTypeNum: string; // hdnTypeNum   (số loại → xác định ao/do/ao_enum)
  unitName: string; // hdnUnitName
}
export type ListAoEnum = string[];

export interface SurveillanceModalData {
  modal_pointName: string;
  modal_surveillanceTypeName: string;
  modal_periodBaseLongName: string; // ${f:h(periodBaseLongName)}
  modal_periodTime: string; // id="modal_periodTime"
  modal_alertType: string; // id="modal_alertType"
  modal_alertTitle: string; // id="modal_alertTitle" → "発生値" | "復旧値"
  modal_alertValue: string; // id="modal_alertValue"
  modal_rowIndex: number;
  // ---- Vị trí ô ----
  modal_parentRowNum: number; // id="modal_parentRowNum"
  modal_parentColNum: number; // id="modal_parentColNum"
  selectTable: PeropdBaseFlagType;
  restoreFlg: string;

  // Danh sách điều khiển hiện tại (searchTable0)
  currentPoints: SurveillanceControlPoint[];
}
// ---- Group trong dropdown ----
interface PointGroup {
  id: string;
  name: string;
}
export interface SurveillanceModalState {
  isOpen: boolean;
  data: SurveillanceModalData | null;

  // searchTable0 — danh sách điều khiển hiện tại
  currentPoints: SurveillanceControlPoint[];

  // searchTable1 — danh sách điểm tìm kiếm
  searchPoints: SearchPoint[];

  // Dropdown group
  groups: PointGroup[];
  selectedGroup: string;

  // Điểm đang được chọn trong searchTable1
  selectedSearchPoint: SearchPoint | null;

  // Giá trị điều khiển đang nhập
  selectedControlValue: string;
  selectedKeepTime: string;
  selectedLimitTime: string;
}

export interface SurveillanceControlListParams {
  pid: string;
  periodSurveillanceType: string;
  startMM: string;
  startDD: string;
  endMM: string;
  endDD: string;
  year: string;
  peropdBaseFlag: string;
  periodGroupId: string;
}
export interface OnRegisterParams {
  points: SurveillanceControlPoint[];
  rowNum: number; // modal_parentRowNum = levelIdx
  colNum: number; // modal_parentColNum = typeIdx
  rowIndex: number;
  tableFlag: PeropdBaseFlagType; // selectTable
}

export interface ControlInputErrors {
  aoEnumValue?: string;
  aoValue?: string;
  doValue?: string;
  maxPoint?: string;
  selectedSearchPoint?: string;
}
