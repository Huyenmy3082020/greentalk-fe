"use client";

import * as React from "react";
import { type DateRange } from "react-day-picker";

import type { ARangeCalendarProps } from "./a-calendar.types";

import { Calendar } from "@/components/ui/calendar";

export const ARangeCalendar = React.forwardRef<HTMLDivElement, ARangeCalendarProps>(
  ({ selected, onSelect, numberOfMonths = 1, ...props }, _) => {
    const [dateRange, setDateRange] = React.useState<DateRange | undefined>(selected);
    const handleSelect = (dateRange: DateRange | undefined) => {
      setDateRange(dateRange);
      onSelect?.(dateRange);
    };
    return (
      <Calendar
        mode="range"
        defaultMonth={dateRange?.from}
        numberOfMonths={numberOfMonths}
        selected={dateRange}
        onSelect={handleSelect}
        captionLayout="dropdown"
        {...props}
      />
    );
  },
);
