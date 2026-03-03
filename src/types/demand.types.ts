import type { MenuIdType } from "./account.types";

export type DemandGraphDuration = 30 | 60;

export interface DemandCycleInfo {
  date: string;
  startTime: string;
  endTime: string;
}

export interface DemandMetrics {
  demandAnticipationValueSum: number | null;
  demandAiValueSum: number | null;
  demandDesiredValueSum: number | null;
  demandAiDesiredValueSum: number | null;
}

export interface DemandGraphProps {
  /** Duration in minutes (30 or 60) */
  duration: DemandGraphDuration;
  /** Demand cycle info */
  cycleInfo?: DemandCycleInfo;
  /** Metrics data */
  metrics?: DemandMetrics;
}

export interface DemandGraphControlsProps {
  /** Current time mode */
  timeMode: "current" | "past";
  /** Selected time */
  selectedTime: string;
  /** Time options */
  timeOptions: Array<{ value: string; label: string }>;
  /** On time mode change */
  onTimeModeChange?: (mode: "current" | "past") => void;
  /** On time change */
  onTimeChange?: (time: string) => void;
  /** On display click */
  onDisplayClick?: () => void;
  /** On point select click */
  onPointSelectClick?: () => void;
  openPointSelectPopup?: boolean;
  setOpenPointSelectPopup?: (open: boolean) => void;
}

export interface DemandStatusItem {
  type: "normal" | "level1" | "level2" | "level3" | "level4" | "failed" | "null";
  width: string;
}

export interface DemandGraphInfoCardsProps {
  duration?: DemandGraphDuration;
  cycleInfo?: DemandCycleInfo;
  metrics?: DemandMetrics;
  viewImageChangeFlag?: string;
  predictedDemandAlertLevel?: number;
  isCurrentInstantWarning?: boolean;
  isNewCycle?: boolean;
  unit?: string;
}

export interface DemandGraphStatusStripProps {
  duration: DemandGraphDuration;
  alertLevelArrays?: number[][];
  unit?: string;
}

export interface DemandQueryParams {
  demandType: MenuIdType;
  pointIds: number[];
  datetime: string;
  typeGraph: number;
}

export interface OldCycleDemandQueryParams {
  demandType: MenuIdType;
  pointIds: number[];
  typeGraph: number;
}

export interface OldCycleDemandResponse {
  arrayOldCycleTxt: string[];
  arrayOldCycleVal: string[];
}

export interface DemandTimeResponse extends DemandResponse {
  ngReason: string;
}

export interface DemandResponse {
  // --- Thời gian (Date/Time) ---
  demandYear: string;
  demandMonth: string;
  demandDay: string;
  demandHourFrom: string;
  demandHourTo: string;
  demandMinuteFrom: string;
  demandMinuteTo: string;
  arrayDemandHHMM: string[]; // Mảng các mốc giờ (VD: "09:00", "09:01")

  // --- Thông tin điểm đo (Point Info) ---
  arrayPointName: string[]; // Tên điểm đo (VD: ["積算電力量", ...])
  arrayPointUnitBase: string[]; // Đơn vị cơ bản (VD: "kW")
  arrayPointUnitProp: string[]; // Đơn vị tích lũy/tính chất (VD: "kWh")
  viewImageChangeFlag: string;

  // --- Giá trị giới hạn (Max Values) ---
  maxValue1: number;
  maxValue2: number;
  maxValue3: number | null;
  maxValue4: number | null;
  maxValue5: number | null;

  // --- AI Values (Dự đoán/Tính toán bởi AI) ---
  // Scalar (Giá trị đơn)
  demandAiValue1: number;
  demandAiValue2: number;
  demandAiValue3: number | null;
  demandAiValue4: number | null;
  demandAiValue5: number | null;

  demandAiDesiredValue1: number | null;
  demandAiDesiredValue2: number;
  demandAiDesiredValue3: number | null;
  demandAiDesiredValue4: number | null;
  demandAiDesiredValue5: number | null;

  // Arrays (Mảng dữ liệu biểu đồ)
  arrayAiValue1: number[];
  arrayAiValue2: number[];
  arrayAiValue3: number[] | null;
  arrayAiValue4: number[] | null;
  arrayAiValue5: number[] | null;

  // --- Anticipation (Dự báo) ---
  // Scalar
  demandAnticipationValue1: number;
  demandAnticipationValue2: number;
  demandAnticipationValue3: number | null;
  demandAnticipationValue4: number | null;
  demandAnticipationValue5: number | null;

  // Arrays
  arrayAnticipation1: number[];
  arrayAnticipation2: number[];
  arrayAnticipation3: number[] | null;
  arrayAnticipation4: number[] | null;
  arrayAnticipation5: number[] | null;

  // --- Desired (Mục tiêu/Mong muốn) ---
  // Scalar
  // Lưu ý: demandDesiredValue1 trong JSON là "－" (string), trong khi Value2 là số.
  // Nên để union type (string | number) để an toàn.
  demandDesiredValue1: string | number;
  demandDesiredValue2: number | string | null;
  demandDesiredValue3: number | string | null;
  demandDesiredValue4: number | string | null;
  demandDesiredValue5: number | string | null;

  // Arrays
  arrayDesired1: number[];
  arrayDesired2: number[];
  arrayDesired3: number[] | null;
  arrayDesired4: number[] | null;
  arrayDesired5: number[] | null;

  // --- PI Values ---
  arrayPiValue1: number[];
  arrayPiValue2: number[];
  arrayPiValue3: number[] | null;
  arrayPiValue4: number[] | null;
  arrayPiValue5: number[] | null;

  // --- Alert Levels (Cảnh báo - Ngưỡng giới hạn) ---

  // Level 1
  alertLv1Value1: number;
  alertLv1Value2: number;
  alertLv1Value3: number | null;
  alertLv1Value4: number | null;
  alertLv1Value5: number | null;

  arrayAlertLv1Value1: number[];
  arrayAlertLv1Value2: number[];
  arrayAlertLv1Value3: number[] | null;
  arrayAlertLv1Value4: number[] | null;
  arrayAlertLv1Value5: number[] | null;

  // Level 2
  alertLv2Value1: number;
  alertLv2Value2: number;
  alertLv2Value3: number | null;
  alertLv2Value4: number | null;
  alertLv2Value5: number | null;

  arrayAlertLv2Value1: number[];
  arrayAlertLv2Value2: number[];
  arrayAlertLv2Value3: number[] | null;
  arrayAlertLv2Value4: number[] | null;
  arrayAlertLv2Value5: number[] | null;

  // Level 3
  alertLv3Value1: number;
  alertLv3Value2: number;
  alertLv3Value3: number | null;
  alertLv3Value4: number | null;
  alertLv3Value5: number | null;
  arrayAlertLv3Value1: number[];
  arrayAlertLv3Value2: number[];
  arrayAlertLv3Value3: number[] | null;
  arrayAlertLv3Value4: number[] | null;
  arrayAlertLv3Value5: number[] | null;

  // Level 4
  alertLv4Value1: number;
  alertLv4Value2: number;
  alertLv4Value3: number | null;
  alertLv4Value4: number | null;
  alertLv4Value5: number | null;

  arrayAlertLv4Value1: number[];
  arrayAlertLv4Value2: number[];
  arrayAlertLv4Value3: number[] | null;
  arrayAlertLv4Value4: number[] | null;
  arrayAlertLv4Value5: number[] | null;

  // --- Alert Level Status Arrays (Trạng thái mức cảnh báo) ---
  arrayAlertLevel1: number[];
  arrayAlertLevel2: number[];
  arrayAlertLevel3: number[] | null;
  arrayAlertLevel4: number[] | null;
  arrayAlertLevel5: number[] | null;
}
