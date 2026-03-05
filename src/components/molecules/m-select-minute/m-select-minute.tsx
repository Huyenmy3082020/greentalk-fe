import React from "react";

import type { MSelectMinuteProps } from "./m-select-minute.types";

import { ASelect } from "@/components/atoms/a-select/a-select";
import { cn } from "@/lib/utils";

export const MSelectMinute = React.forwardRef(
  <T extends object>(
    {
      label,
      value,
      defaultValue,
      minuteRange = [0, 60],
      step = 1,
      onChange,
      className,
      classNames,
      ...props
    }: MSelectMinuteProps<T>,
    ref: React.Ref<HTMLButtonElement>,
  ) => {
    const [selectedValue, setSelectedValue] = React.useState(value ?? defaultValue);

    React.useEffect(() => {
      if (value !== undefined) {
        setSelectedValue(value);
      }
    }, [value]);

    const minuteOptions = React.useMemo(() => {
      const [rawStart, rawEnd] = minuteRange ?? [0, 60];
      const safeStep = Number.isFinite(step) && step > 0 ? step : 1;

      const start = Math.min(60, Math.max(0, Math.floor(rawStart ?? 0)));
      const end = Math.min(60, Math.max(0, Math.floor(rawEnd ?? 60)));
      const from = Math.min(start, end);
      const to = Math.max(start, end);

      const options: { value: string; label: string }[] = [];
      for (let m = from; m <= to; m += safeStep) {
        options.push({ value: String(m), label: String(m).padStart(2, "0") });
      }

      return options;
    }, [minuteRange, step]);

    /**
     * Handle minute selection change.
     *
     * @param minute - Selected minute value as a string (e.g. "0", "15", "59").
     */
    const handleChange = (minute: string) => {
      setSelectedValue(minute);
      onChange?.(minute);
    };

    return (
      <ASelect
        ref={ref}
        label={label}
        value={selectedValue}
        onChange={handleChange}
        options={minuteOptions}
        className={cn("w-[96px]", className)}
        classNames={{
          item: cn(classNames?.item),
          label: cn(classNames?.label),
          wrapper: cn(classNames?.wrapper),
        }}
        size="lg"
        {...props}
      />
    );
  },
);
