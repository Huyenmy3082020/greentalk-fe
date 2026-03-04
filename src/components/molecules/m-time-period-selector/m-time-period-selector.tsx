import { useEffect, useState } from "react";

import type { MTimePeriodSelectorProps } from "./types";

import { Body2, Caption } from "@/components/atoms/a-typography";
import { cn } from "@/lib/utils";

export function MTimePeriodSelector<T>({
  label,
  periods,
  onPeriodChange,
  period,
  disabled,
}: MTimePeriodSelectorProps<T>) {
  const [selectedPeriod, setSelectedPeriod] = useState<T | undefined>(period);

  useEffect(() => {
    setSelectedPeriod(period);
  }, [period]);

  const handlePeriodChange = (period: T) => {
    setSelectedPeriod(period);
    onPeriodChange?.(period);
  };

  return (
    <div className="w-max flex items-center gap-3 p-1 bg-slate-100 rounded-[8px]">
      {label && <Caption className="pl-2">{label}</Caption>}
      <div className="flex gap-0 bg-gray-100 p-0.5 rounded-[4px]" aria-disabled={disabled}>
        {periods.map((p) => (
          <div
            aria-disabled={disabled}
            key={p.key as string}
            onClick={p.key !== period ? () => handlePeriodChange(p.key) : undefined}
            className={cn(
              "relative px-[18px] py-0.5 rounded-none transition-colors bg-white cursor-pointer",
            )}
          >
            {selectedPeriod === p.key && (
              <div className="absolute inset-0 bg-primary  rounded-[4px] transition-all">
                <Body2 className="text-white text-center leading-6">{p.label}</Body2>
              </div>
            )}
            <Body2 className="text-slate-400">{p.label}</Body2>
          </div>
        ))}
      </div>
    </div>
  );
}
