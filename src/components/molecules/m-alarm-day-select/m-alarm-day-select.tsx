"use client";

import { CalendarDays, X } from "lucide-react";
import * as React from "react";

import type { MAlarmDaySelectProps } from "./m-alarm-day-select.types";

import { ABadge } from "@/components/atoms/a-badge";
import { AFieldLabel } from "@/components/atoms/a-field";
import { Checkbox } from "@/components/ui/checkbox";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

export const MAlarmDaySelect = ({
  label,
  options,
  selected,
  onChange,
  placeholder = "",
}: MAlarmDaySelectProps) => {
  const [open, setOpen] = React.useState(false);

  const selectedOptions = React.useMemo(
    () => options.filter((o) => selected.includes(o.value)),
    [options, selected],
  );

  const toggleValue = (value: string) => {
    if (selected.includes(value)) onChange(selected.filter((v) => v !== value));
    else onChange([...selected, value]);
  };

  const handleRemove = (value: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onChange(selected.filter((v) => v !== value));
  };

  return (
    <div className="relative w-full group">
      <AFieldLabel
        label={label}
        className={cn(
          "bg-background-secondary transition-colors",
          "group-has-[[data-state=open]]:text-primary",
        )}
      />

      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            className={cn(
              "w-full h-11 rounded-[8px] border border-input bg-background-secondary",
              "px-4 py-2.5 flex items-end justify-between gap-4",
              "hover:border-ring data-[state=open]:border-primary",
              "focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[2px] outline-none",
            )}
          >
            <div className="flex flex-1 flex-wrap items-center gap-2 overflow-hidden">
              {selectedOptions.length === 0 ? (
                <span className="text-muted-foreground text-sm">{placeholder}</span>
              ) : (
                selectedOptions.map((opt) => (
                  <ABadge
                    key={opt.value}
                    className={cn(
                      "bg-green-100 text-primary rounded-[4px] border-none",
                      "px-1 py-[3px] gap-1",
                      "text-sm font-medium leading-[18px]",
                    )}
                  >
                    {opt.label}
                    <button
                      type="button"
                      className="rounded-[2px]"
                      onClick={(e) => handleRemove(opt.value, e)}
                    >
                      <X className="size-[18px]" />
                    </button>
                  </ABadge>
                ))
              )}
            </div>

            <CalendarDays
              className={cn(
                "size-6 shrink-0 text-muted-foreground",
                "group-has-[[data-state=open]]:text-primary",
              )}
            />
          </button>
        </PopoverTrigger>

        <PopoverContent
          align="start"
          className={cn(
            "bg-popover rounded-[4px] p-4 w-[var(--radix-popover-trigger-width)]",
            "shadow-[0_4px_8px_rgba(0,0,0,0.08)]",
          )}
        >
          <div className="flex flex-col gap-4">
            {options.map((opt) => {
              const isChecked = selected.includes(opt.value);
              return (
                <label
                  key={opt.value}
                  className="flex items-center gap-2 cursor-pointer select-none"
                >
                  <Checkbox
                    checked={isChecked}
                    onCheckedChange={() => toggleValue(opt.value)}
                    className={cn(
                      "size-5 rounded-[2px] border-[1.5px]",
                      isChecked ? "border-primary" : "border-input",
                      "[&_[data-slot=checkbox-indicator]_svg]:size-4",
                    )}
                  />
                  <span className="text-base leading-5 tracking-[0.024px] text-slate-900">
                    {opt.label}
                  </span>
                </label>
              );
            })}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
};
