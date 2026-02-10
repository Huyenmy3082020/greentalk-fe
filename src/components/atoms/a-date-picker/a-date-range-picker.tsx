import { ChevronDownIcon } from "lucide-react";
import * as React from "react";
import { dateMatchModifiers, type DateRange } from "react-day-picker";
import { useTranslation } from "react-i18next";

import { AButton } from "../a-button";
import { ACalendar } from "../a-calendar";

import { ADatePickerWrapper } from "./a-date-picker-wrapper";

import type { ADateRangePickerProps } from "./a-date-picker.types";
import type { LanguageCode } from "@/lib/configs";

import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { formatDateTime, getDateLocale } from "@/lib/helpers";
import { cn } from "@/lib/utils";

export const ADateRangePicker = React.forwardRef<HTMLButtonElement, ADateRangePickerProps>(
  (
    {
      id,
      label,
      selected,
      onSelect,
      open,
      onOpenChange,
      disabled,
      calendarProps,
      className,
      required,
      dateFormat = "DISPLAY",
      classNames,
      ...props
    },
    ref,
  ) => {
    const { t, i18n } = useTranslation("common");
    const [dateRange, setDateRange] = React.useState<DateRange | undefined>(selected);

    const dateLocale = React.useMemo(() => {
      const lng = i18n.language.split("-")[0] as LanguageCode;
      return getDateLocale(lng);
    }, [i18n]);

    const isDisabled = React.useMemo(() => {
      if (!dateRange || !disabled) return false;
      const { from, to } = dateRange;
      if (from && dateMatchModifiers(from, disabled)) return true;
      if (to && dateMatchModifiers(to, disabled)) return true;
      return false;
    }, [dateRange, disabled]);

    const handleSelect = (date: DateRange | undefined) => {
      setDateRange(date);
      onSelect?.(date);
    };

    return (
      <ADatePickerWrapper
        id={id}
        label={label}
        required={required}
        className={classNames?.wrapper}
        classNames={{
          label: classNames?.label,
        }}
        disabled={isDisabled}
      >
        <Popover open={open} onOpenChange={onOpenChange}>
          <PopoverTrigger asChild>
            <AButton
              ref={ref}
              id={id}
              variant="outline"
              className={cn(
                "w-48 justify-between font-normal border-input ",
                "group-hover:enabled:bg-transparent",
                "group-hover:enabled:border-primary",
                "disabled:text-muted-foreground disabled:border-input disabled:bg-gray-100",
                className,
              )}
              {...props}
            >
              {selected?.from && selected?.to
                ? `${formatDateTime(selected?.from, dateFormat, dateLocale)} - ${formatDateTime(selected?.to, dateFormat, dateLocale)}`
                : t("date.selectDateRange")}
              <ChevronDownIcon />
            </AButton>
          </PopoverTrigger>
          <PopoverContent className="w-auto overflow-hidden p-0" align="start">
            <ACalendar
              required
              mode="range"
              selected={dateRange}
              endMonth={dateRange?.to}
              startMonth={dateRange?.from}
              onSelect={handleSelect}
              disabled={disabled}
              {...calendarProps}
            />
          </PopoverContent>
        </Popover>
      </ADatePickerWrapper>
    );
  },
);

ADateRangePicker.displayName = "ADateRangePicker";
