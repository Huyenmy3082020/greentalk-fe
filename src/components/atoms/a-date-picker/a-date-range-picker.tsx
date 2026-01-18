"use client";

import { ChevronDownIcon } from "lucide-react";
import * as React from "react";
import { useTranslation } from "react-i18next";

import { ARangeCalendar } from "../a-calendar";

import type { ADateRangePickerProps } from "./a-date-picker.types";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export const ADateRangePicker = React.forwardRef<HTMLButtonElement, ADateRangePickerProps>(
  ({ label, selected, onSelect, open, onOpenChange, ...props }, ref) => {
    const { t } = useTranslation("common");
    return (
      <div className="flex flex-col gap-3">
        <Label htmlFor="dates" className="px-1">
          {label}
        </Label>
        <Popover open={open} onOpenChange={onOpenChange}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              id="dates"
              className="w-56 justify-between font-normal"
              ref={ref}
              {...props}
            >
              {selected?.from && selected?.to
                ? `${selected.from.toLocaleDateString()} - ${selected.to.toLocaleDateString()}`
                : t("date.selectDateRange")}
              <ChevronDownIcon />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto overflow-hidden p-0" align="start">
            <ARangeCalendar selected={selected} onSelect={onSelect} />
          </PopoverContent>
        </Popover>
      </div>
    );
  },
);
