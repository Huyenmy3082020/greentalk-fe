"use client";

import { CalendarDays } from "lucide-react";
import * as React from "react";
import { useTranslation } from "react-i18next";

import { AButton } from "../a-button";
import { ACalendar } from "../a-calendar";
import { AFieldLabel } from "../a-field";

import type { ADatePickerProps } from "./a-date-picker.types";

import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

/**
 * See {@link https://ui.shadcn.com/blocks/calendar} for more information.
 */
export const ADatePicker = React.forwardRef<HTMLDivElement, ADatePickerProps>(
  ({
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
    displayFormat,
    ...props
  }) => {
    const { t } = useTranslation("common");
    const [date, setDate] = React.useState<Date | undefined>(selected);

    const handleSelect = (date: Date | undefined) => {
      setDate(date);
      onSelect?.(date);
    };
    return (
      <div className={cn("relative w-fit group", className)}>
        {label && (
          <AFieldLabel
            htmlFor={id}
            required={required}
            label={label}
            className={cn(
              "transition-colors",

              // --- NHÓM 1: MẶC ĐỊNH & CARD ---
              "[[data-slot=card]_&]:bg-card",

              // --- NHÓM 2: TRẠNG THÁI BÌNH THƯỜNG (Primary) ---
              // Chỉ hiện màu xanh nếu KHÔNG có lỗi (aria-invalid=false/undefined)
              "group-hover:text-primary",
              "group-focus-within:text-primary",
              "group-has-[[data-state=open]]:text-primary",

              // --- NHÓM 3: TRẠNG THÁI LỖI (Destructive) ---
              // Đặt ở đây để ghi đè hoàn toàn nhóm 2 khi aria-invalid=true
              "group-has-[[aria-invalid=true]]:text-destructive",
              "group-has-[[aria-invalid=true]:hover]:text-destructive/90",
              // Thêm dòng này để khi đang MỞ mà vẫn LỖI thì nó vẫn ĐỎ
              "group-has-[[data-state=open][aria-invalid=true]]:text-destructive",

              // --- NHÓM 4: DISABLED ---
              "group-has-[:disabled]:text-muted-foreground",
            )}
          />
        )}

        <Popover open={open} onOpenChange={onOpenChange}>
          <PopoverTrigger asChild>
            <AButton
              variant="outline"
              id={id}
              className={cn(
                "w-48 justify-between font-normal border-input ",
                "hover:bg-transparent",
                "group-hover:border-primary",
                className,
              )}
              {...props}
            >
              {date
                ? displayFormat
                  ? displayFormat(date)
                  : date.toLocaleDateString()
                : t("datePicker.selectDate")}
              <CalendarDays className="h-4 w-4 opacity-50  group-hover:text-primary" />
            </AButton>
          </PopoverTrigger>
          <PopoverContent className="w-auto overflow-hidden p-0" align="start">
            <ACalendar
              selected={date}
              onSelect={handleSelect}
              disabled={disabled}
              {...calendarProps}
            />
          </PopoverContent>
        </Popover>
      </div>
    );
  },
);
