import type { ACalendarProps } from "../a-calendar/a-calendar.types";
import type { DateRange, Matcher } from "react-day-picker";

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
  /**
   * Disable specific dates (e.g., { after: new Date() } to disable future dates)
   */
  disabled?: Matcher | Matcher[];
  /**
   * Props to pass to the underlying calendar component.
   */
  calendarProps?: Omit<ACalendarProps, "selected" | "onSelect" | "disabled">;
  /**
   * Class name for custom styling
   */
  className?: string;
  id?: string;
  required?: boolean;
  /**
   * Custom format function for displaying the selected date.
   * @param date - The selected date.
   * @returns Formatted date string.
   */
  displayFormat?: (date: Date) => string;
  classNames?: {
    label?: string;
  };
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
