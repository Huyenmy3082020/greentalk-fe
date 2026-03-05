import type { ASelectProps } from "@/components/atoms/a-select/a-select.types";

export type MSelectMinuteProps<T extends object> = {
  /**
   * Minute range used to generate options.
   *
   * Interpreted as `[startInclusive, endExclusive]` and clamped to `[0, 60]`.
   * Defaults to `[0, 60]` (i.e. 0..59).
   */
  minuteRange?: [number, number];
  /** Interval step (in minutes) between options. Defaults to `1`. */
  step?: number;
} & ASelectProps<T>;

export type MSelectRangeMinuteProps<T extends object> = {} & MSelectMinuteProps<T>;
