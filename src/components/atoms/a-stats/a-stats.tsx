import { ArrowDownIcon, ArrowUpIcon } from "lucide-react";

import type { AStatsProps } from "./a-stats.types";

import { Stat, StatIndicator, StatLabel, StatTrend, StatValue } from "@/components/ui/stat";

export const AStats = ({ items }: AStatsProps) => {
  return (
    <div>
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <Stat>
            {item?.label && <StatLabel>{item?.label}</StatLabel>}
            {item?.icon && (
              <StatIndicator variant="icon" color={item?.color}>
                {Icon && <Icon />}
              </StatIndicator>
            )}
            {item?.value && <StatValue>{item?.value}</StatValue>}
            <StatTrend trend={item?.trendType}>
              {item.trendType === "up" && <ArrowUpIcon />}
              {item.trendType === "down" && <ArrowDownIcon />}
              {item.trendText}
            </StatTrend>
          </Stat>
        );
      })}
    </div>
  );
};
