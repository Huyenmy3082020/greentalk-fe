import type { ASelectProps } from "@/components/atoms/a-select/a-select.types";

export type MSelectHourProps<T extends object> = {
  formatHour?: 24 | 12;
  stepMinute?: number;
} & ASelectProps<T>;

export type MSelectRangeHourProps<T extends object> = {} & MSelectHourProps<T>;
