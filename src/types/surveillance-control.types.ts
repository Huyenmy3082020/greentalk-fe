import type { PeropdBaseFlagType } from "@/components/organisms/o-surveillance-control/o-surveillance-control-default";

// ---- Thứ trong tuần ----
export interface DayOfWeek {
  name: string;
  value: string; // "0" = không làm việc, "1" = làm việc
}

// ---- Row data ----
export interface SurveillanceControlRow {
  // ---- Thông tin chung ----
  periodId: number;
  periodBaseFlag: string; // "1" | "0"
  periodTime: string;
  periodStartTime: string;
  periodFinishTime: string;
  isEdit: string; // "1" | "0"

  demandDesiredValue: string | null;

  // ---- alertLevelValue ----

  alertLevelValue: [string, string][];

  // ---- alertLevelControls ----

  alertLevelControls: [string[], string[]][];

  // ---- IDs ----
  ctlSurveillanceId: string[];
  ctlSurveillanceIds: [string, string][];

  // ---- Point data — comma-separated strings ----
  ctlPointIds: [string, string][];
  ctlPointNames: [string, string][];
  ctlPointTypes: [string, string][];
  ctlPointValues: [string, string][];
  ctlPointRealTypes: [string, string][];
  ctlPointRealValues: [string, string][];
  ctlPointUnitNames: [string, string][];
  ctlPointAuths: [string, string][];
  ctlKeepTimes: [string, string][];
  ctlLimitTimes: [string, string][];
}

export interface SurveillanceControlResponse {
  pid: string; // "2"
  periodGroupId: string;
  periodSurveillanceType: string;
  modeSpecial: string;
  peropdBaseFlag: string;
  pointName: string;
  periodStart: string | null;
  periodEnd: string | null;
  surveillanceType: number;

  workDayOfWeeks: DayOfWeek[];
  notWorkDayOfWeeks: DayOfWeek[];
  dayOfWeeks: DayOfWeek[];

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
  pointType: string; // hdnTypeName
  pointTypeNum: string; // hdnTypeNum
  unitName: string; // hdnUnitName
}
export type ListAoEnum = string[];

export interface SurveillanceModalData {
  modal_pointName: string;
  modal_surveillanceTypeName: string;
  modal_periodBaseLongName: string; // ${f:h(periodBaseLongName)}
  modal_periodTime: string; // id="modal_periodTime"
  modal_alertType: string; // id="modal_alertType"
  modal_alertTitle: string; // id="modal_alertTitle"
  modal_alertValue: string; // id="modal_alertValue"
  modal_rowIndex: number;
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
}
