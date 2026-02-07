import React from "react";
import { useTranslation } from "react-i18next";

import { Calendar } from "@/components/ui/calendar";
import { type LanguageCode } from "@/lib/configs";
import { getDateFormatters, getDateLocale } from "@/lib/helpers";

/**
 * See {@link https://ui.shadcn.com/blocks/calendar} for more information.
 */
export const ACalendar = React.forwardRef<HTMLDivElement, React.ComponentProps<typeof Calendar>>(
  ({ numberOfMonths = 1, formatters, locale, ...props }, _) => {
    const { i18n } = useTranslation();

    const dateLocale = React.useMemo(() => {
      const lng = i18n.language.split("-")[0] as LanguageCode;
      return locale ? locale : getDateLocale(lng);
    }, [i18n, locale]);

    const dateFormatters = React.useMemo(
      () => ({
        ...getDateFormatters(dateLocale),
        ...formatters,
      }),
      [dateLocale, formatters],
    );

    return (
      <Calendar
        numberOfMonths={numberOfMonths}
        captionLayout="dropdown"
        locale={dateLocale}
        formatters={dateFormatters}
        {...props}
      />
    );
  },
);

ACalendar.displayName = "ACalendar";
