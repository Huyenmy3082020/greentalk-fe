export type MTimePeriodSelectorItem<T> = {
  key: T;
  label: string;
};

export type MTimePeriodSelectorProps<T> = {
  label: string;
  onPeriodChange?: (period: T) => void;
  period?: T;
  periods: MTimePeriodSelectorItem<T>[];
  disabled?: boolean;
};
