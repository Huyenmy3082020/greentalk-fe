import { ArrowDownIcon, ArrowUpIcon } from "lucide-react";

import { Subtitle1 } from "../a-typography";

import type { AStatProps } from "./a-stat.types";

import { Stat, StatIndicator, StatLabel, StatTrend } from "@/components/ui/stat";
import { cn } from "@/lib/utils";

export const AStat = ({
  label,
  color,
  icon,
  trendText,
  trendType,
  value,
  className,
  lineColor,
  classNames,
}: AStatProps) => {
  const Icon = icon;
  return (
    <Stat className={cn("min-h-[68px] max-h-fit", className)}>
      {lineColor && (
        <div
          className="min-w-1 h-full rounded-full"
          style={{
            backgroundColor: lineColor,
          }}
        />
      )}
      <div className="h-full flex flex-col justify-between">
        {label && (
          <StatLabel
            className={cn(
              "text-sm font-medium leading-[20px] tracking-[1.25px] line-clamp-2",
              classNames?.label,
            )}
          >
            {label}
          </StatLabel>
        )}
        {icon && (
          <StatIndicator variant="icon" color={color}>
            {Icon && <Icon />}
          </StatIndicator>
        )}
        <Subtitle1 className={cn("text-foreground", classNames?.value)}>{value}</Subtitle1>
        {trendType && (
          <StatTrend trend={trendType}>
            {trendType === "up" && <ArrowUpIcon />}
            {trendType === "down" && <ArrowDownIcon />}
            {trendText}
          </StatTrend>
        )}
      </div>
    </Stat>
  );
};
