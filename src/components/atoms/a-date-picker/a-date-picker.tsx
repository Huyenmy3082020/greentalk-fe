"use client";

import { ChevronDownIcon } from "lucide-react";
import * as React from "react";
import { useTranslation } from "react-i18next";

import { ACalendar } from "../a-calendar";

import type { ADatePickerProps } from "./a-date-picker.types";

import { Button } from "@/components/ui/button";
import { FieldLabel } from "@/components/ui/field";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

/**
 * See {@link https://ui.shadcn.com/blocks/calendar} for more information.
 */
export const ADatePicker = React.forwardRef<HTMLDivElement, ADatePickerProps>(
  ({ label, selected, onSelect, open, onOpenChange, ...props }) => {
    const { t } = useTranslation("common");
    const [date, setDate] = React.useState<Date | undefined>(selected);

    const handleSelect = (date: Date | undefined) => {
      setDate(date);
      onSelect?.(date);
    };
    return (
      <div className="flex flex-col gap-3">
        {label && (
          <FieldLabel htmlFor="date" className="px-1">
            {label}
          </FieldLabel>
        )}

        <Popover open={open} onOpenChange={onOpenChange}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              id="date"
              className="w-48 justify-between font-normal"
              {...props}
            >
              {date ? date.toLocaleDateString() : t("datePicker.selectDate")}
              <ChevronDownIcon />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto overflow-hidden p-0" align="start">
            <ACalendar selected={date} onSelect={handleSelect} />
          </PopoverContent>
        </Popover>
      </div>
    );
  },
);
