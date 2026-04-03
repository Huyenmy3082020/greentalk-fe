"use client";

import { CalendarDays } from "lucide-react";
import * as React from "react";
import { useTranslation } from "react-i18next";

import { AButton } from "../a-button";
import { ACalendar } from "../a-calendar";

import { ADatePickerWrapper } from "./a-date-picker-wrapper";

import type { ADateSinglePickerProps } from "./a-date-picker.types";
import type { LanguageCode } from "@/lib/configs";

import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { formatDateTime, getDateLocale } from "@/lib/helpers";
import { cn } from "@/lib/utils";

/**
 * See {@link https://ui.shadcn.com/blocks/calendar} for more information.
 */
export const ADatePicker = React.forwardRef<HTMLButtonElement, ADateSinglePickerProps>(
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
      required = true,
      dateFormat = "DISPLAY",
      classNames,
      disabledDay,
      placeholder,
      ...props
    },
    ref,
  ) => {
    const { t, i18n } = useTranslation("common");
    const [date, setDate] = React.useState<Date | undefined>(selected);
    const [internalOpen, setInternalOpen] = React.useState(false);
    const isOpen = open ?? internalOpen;

    const dateLocale = React.useMemo(() => {
      const lng = i18n.language.split("-")[0] as LanguageCode;
      return getDateLocale(lng);
    }, [i18n]);

    const handleOpenChange = (v: boolean) => {
      onOpenChange?.(v);
      if (open === undefined) {
        setInternalOpen(v);
      }
    };

    React.useEffect(() => {
      if (selected) {
        setDate(selected);
      }
    }, [selected]);
    const handleSelect = (date: Date | undefined) => {
      setDate(date);
      onSelect?.(date);
      handleOpenChange(false);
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
        disabled={disabled}
      >
        <Popover open={isOpen} onOpenChange={handleOpenChange}>
          <PopoverTrigger asChild>
            <AButton
              ref={ref}
              id={id}
              disabled={disabled}
              variant="outline"
              className={cn(
                "w-48 justify-between font-normal border-input bg-transparent ",
                "group-hover:enabled:bg-transparent",
                "group-hover:enabled:border-primary",
                "disabled:text-muted-foreground disabled:border-input disabled:bg-gray-100",
                className,
              )}
              {...props}
            >
              {date
                ? formatDateTime(date, dateFormat, dateLocale)
                : placeholder || t("datePicker.selectDate")}
              <CalendarDays
                className={cn("size-4  group-hover:enabled:text-primary", {
                  "text-gray-400": disabled,
                })}
              />
            </AButton>
          </PopoverTrigger>
          <PopoverContent className="w-auto overflow-hidden p-0" align="start">
            <ACalendar
              required={required}
              mode="single"
              selected={date}
              defaultMonth={date}
              onSelect={handleSelect}
              disabled={disabledDay}
              {...calendarProps}
            />
          </PopoverContent>
        </Popover>
      </ADatePickerWrapper>
    );
  },
);

ADatePicker.displayName = "ADatePicker";
