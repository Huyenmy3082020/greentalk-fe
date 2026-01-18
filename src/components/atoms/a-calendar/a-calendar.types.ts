import type { Calendar } from "@/components/ui/calendar";
import type { DateRange } from "react-day-picker";

export type ACalendarProps = {
  /**
   * The selected date.
   */
  selected: Date | undefined;
  /**
   * Callback fired when the selected date changes.
   */
  onSelect: (date: Date | undefined) => void;
  /**
   * The number of months to display.
   */
  numberOfMonths?: number;
} & Omit<React.ComponentProps<typeof Calendar>, "mode">;

export type ARangeCalendarProps = {
  /**
   * The selected date range.
   */
  selected: DateRange | undefined;
  /**
   * Callback fired when the selected date range changes.
   */
  onSelect: (dateRange: DateRange | undefined) => void;
  /**
   * The number of months to display.
   */
  numberOfMonths?: number;
} & Omit<React.ComponentProps<typeof Calendar>, "mode">;
