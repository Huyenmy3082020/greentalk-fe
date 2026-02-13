import React from "react";

import { buildPointLabel } from "./o-management-graph-history.helper";

import type { DemandPointSelect } from "@/types";

import { AStat } from "@/components/atoms/a-stat";
import { Card } from "@/components/ui/card";
import { DEMAND_POINT_SELECTED_COLORS } from "@/lib/configs";
import { cn } from "@/lib/utils";

interface Props {
  selectedPoints: DemandPointSelect[];
}
export const OManagementGraphHistoryStats = ({ selectedPoints }: Props) => {
  const summaryCards = React.useMemo(() => {
    const items = selectedPoints?.slice(0, 5);
    const fallback = Array.from({ length: Math.max(0, 5 - items.length) }).map(() => null);
    return [...items, ...fallback];
  }, [selectedPoints]);
  return (
    <Card className="p-4 border-0">
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
        {summaryCards?.map((point, index) => (
          <AStat
            label={buildPointLabel(point)}
            value={point?.unitName}
            key={index}
            className={cn(
              "border border-gray-200 bg-slate-50 rounded-lg p-2 flex items-center gap-4",
              !point && "opacity-50",
            )}
            lineColor={DEMAND_POINT_SELECTED_COLORS[index % DEMAND_POINT_SELECTED_COLORS.length]}
            classNames={{
              label: "text-slate-400",
            }}
          />
        ))}
      </div>
    </Card>
  );
};
