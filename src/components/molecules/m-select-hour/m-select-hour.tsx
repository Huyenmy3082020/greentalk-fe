import React from "react";

import type { MSelectHourProps } from "./m-select-hour.types";

import { ASelect } from "@/components/atoms/a-select/a-select";
import { cn } from "@/lib/utils";

export const MSelectHour = React.forwardRef(
  <T extends object>(
    {
      label,
      value,
      defaultValue,
      formatHour = 24,
      stepMinute = 30,
      onChange,
      className,
      classNames,
      ...props
    }: MSelectHourProps<T>,
    ref: React.Ref<HTMLButtonElement>,
  ) => {
    const [selectedValue, setSelectedValue] = React.useState(value || defaultValue);

    React.useEffect(() => {
      if (value !== undefined) {
        setSelectedValue(value);
      }
    }, [value]);

    const timeOptions = React.useMemo(() => {
      const options: { value: string; label: string }[] = [];
      const is24Hours = formatHour === 24;
      const periods = is24Hours ? [""] : ["AM", "PM"];

      periods.forEach((period) => {
        for (let h = is24Hours ? 0 : 1; h < (is24Hours ? 24 : 13); h++) {
          for (let m = 0; m < 60; m += stepMinute) {
            const hourStr = String(h).padStart(2, "0");
            const minuteStr = String(m).padStart(2, "0");
            const value = is24Hours
              ? `${hourStr}:${minuteStr}`
              : `${hourStr}:${minuteStr} ${period}`;
            const label = is24Hours ? `${hourStr}:${minuteStr}` : `${h}:${minuteStr} ${period}`;
            options.push({ value, label });
          }
        }
      });

      return options;
    }, [formatHour, stepMinute]);

    const handleChange = (time: string) => {
      setSelectedValue(time);
      onChange?.(time);
    };
    return (
      <ASelect
        ref={ref}
        label={label}
        value={selectedValue}
        onChange={handleChange}
        options={timeOptions}
        className={cn("w-[130px]", "*:data-[slot=select-value]:mx-auto", className)}
        classNames={{
          item: cn("justify-center", classNames?.item),
          label: cn(classNames?.label),
          wrapper: cn(classNames?.wrapper),
        }}
        size="lg"
        {...props}
      />
    );
  },
);
