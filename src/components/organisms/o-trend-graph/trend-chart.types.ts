import type { ApiError } from "@/types";
import type { AxiosError } from "axios";

export type TrendTimeMode = "current" | "past";

export type TrendDisplayMethod = "pointSelect" | "pointGroup";

export type TrendYGroupMode = "point" | "unit";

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
  dataDateFrom?: string | null;
  dataDateTo?: string | null;
  yGroupMode?: "point" | "unit";
  onYGroupModeChange?: (mode: "point" | "unit") => void;
  hasSelectedPoints?: boolean;
  error?: AxiosError<ApiError> | null;
  isLoading?: boolean;
  invalidField?: string | null;
}
