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
}
