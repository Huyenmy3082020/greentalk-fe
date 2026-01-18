import type { DateRange } from "react-day-picker";

export type ADatePickerProps = {
  /**
   * Whether the date picker is open.
   */
  open?: boolean;
  /**
   * Callback fired when the date picker is opened or closed.
   */
  onOpenChange?: (open: boolean) => void;
  /**
   * The label for the date picker.
   */
  label: string;
  /**
   * The selected date.
   */
  selected: Date | undefined;
  /**
   * Callback fired when the selected date changes.
   */
  onSelect: (date: Date | undefined) => void;
};

export type ADateRangePickerProps = {
  /**
   * Whether the date range picker is open.
   */
  open?: boolean;
  /**
   * Callback fired when the date range picker is opened or closed.
   */
  onOpenChange?: (open: boolean) => void;
  /**
   * The label for the date range picker.
   */
  label: string;
  /**
   * The selected date range.
   */
  selected: DateRange | undefined;
  /**
   * Callback fired when the selected date range changes.
   */
  onSelect: (dateRange: DateRange | undefined) => void;
};
