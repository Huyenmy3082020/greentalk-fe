import type { ASelectProps } from "@/components/atoms/a-select";

export type MSelectHourProps = {
  formatHour?: 24 | 12;
  stepMinute?: number;
} & ASelectProps;

export type MSelectRangeHourProps = {} & MSelectHourProps;
