import { ArrowDownIcon, ArrowUpIcon } from "lucide-react";

import type { AStatProps } from "./a-stat.types";

import { Stat, StatIndicator, StatLabel, StatTrend, StatValue } from "@/components/ui/stat";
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
    <Stat className={cn(className)}>
      {lineColor && (
        <div
          className="w-1 h-12 rounded-full"
          style={{
            backgroundColor: lineColor,
          }}
        />
      )}
      <div>
        {label && <StatLabel className={classNames?.label}>{label}</StatLabel>}
        {icon && (
          <StatIndicator variant="icon" color={color}>
            {Icon && <Icon />}
          </StatIndicator>
        )}
        {value && <StatValue className={classNames?.value}>{value}</StatValue>}
        <StatTrend trend={trendType}>
          {trendType === "up" && <ArrowUpIcon />}
          {trendType === "down" && <ArrowDownIcon />}
          {trendText}
        </StatTrend>
      </div>
    </Stat>
  );
};
