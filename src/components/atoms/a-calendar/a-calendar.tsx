import React from "react";

import type { ACalendarProps } from "./a-calendar.types";

import { Calendar } from "@/components/ui/calendar";

/**
 * See {@link https://ui.shadcn.com/blocks/calendar} for more information.
 */
export const ACalendar = React.forwardRef<HTMLDivElement, ACalendarProps>(
  ({ selected, onSelect, numberOfMonths = 1, ...props }) => {
    return (
      <Calendar
        mode="single"
        defaultMonth={selected}
        numberOfMonths={numberOfMonths}
        selected={selected}
        onSelect={onSelect}
        captionLayout="dropdown"
        {...props}
      />
    );
  },
);
