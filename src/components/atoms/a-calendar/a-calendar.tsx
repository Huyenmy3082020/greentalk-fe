import { enUS, ja, vi } from "date-fns/locale";
import React from "react";
import { useTranslation } from "react-i18next";

import type { ACalendarProps } from "./a-calendar.types";

import { Calendar } from "@/components/ui/calendar";

/**
 * Map i18n language code to date-fns locale.
 */
const localeMap = { ja, vi, en: enUS } as const;

/**
 * See {@link https://ui.shadcn.com/blocks/calendar} for more information.
 */
export const ACalendar = React.forwardRef<HTMLDivElement, ACalendarProps>(
  ({ selected, onSelect, numberOfMonths = 1, locale, formatters, ...props }, _) => {
    const { i18n } = useTranslation();
    const dateLocale = locale ?? localeMap[i18n.language as keyof typeof localeMap] ?? ja;

    return (
      <Calendar
        mode="single"
        defaultMonth={selected}
        numberOfMonths={numberOfMonths}
        selected={selected}
        onSelect={onSelect}
        captionLayout="dropdown"
        locale={dateLocale}
        formatters={{
          formatMonthDropdown: (date) =>
            date.toLocaleString(dateLocale.code ?? "default", { month: "short" }),
          ...formatters,
        }}
        {...props}
      />
    );
  },
);
