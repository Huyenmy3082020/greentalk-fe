/** Chế độ thời gian: hiện tại hoặc quá khứ */
export type TrendTimeMode = "current" | "past";

/** Phương thức chọn điểm: theo point hoặc theo nhóm */
export type TrendDisplayMethod = "pointSelect" | "pointGroup";

/** Chế độ nhóm trục Y: theo từng point hoặc gộp theo đơn vị đo */
export type TrendYGroupMode = "point" | "unit";

/** Chế độ scale trục Y: tự động hoặc thủ công */
export type TrendScaleMode = "auto" | "manual";

export interface TrendSeriesConfig {
  name: string;
  data: [number, number | null][];
  color: string;
  unit: string;
  hasData: boolean;
  naData: [number, null][];
}

export interface OTrendGraphChartProps {
  seriesData: TrendSeriesConfig[];
  /** Thời gian bắt đầu khung trục X từ API */
  dataDateFrom?: string | null;
  /** Thời gian kết thúc khung trục X từ API */
  dataDateTo?: string | null;
  yGroupMode?: "point" | "unit";
  onYGroupModeChange?: (mode: "point" | "unit") => void;
  /** True nếu user đã chọn ít nhất 1 point — phân biệt "chưa chọn" vs "đã chọn nhưng API rỗng" */
  hasSelectedPoints?: boolean;
}
