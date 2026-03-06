import React from "react";

import type { DemandPointSelect } from "@/types";

import { Body2, Subtitle1 } from "@/components/atoms/a-typography";
import { Card, CardContent } from "@/components/ui/card";
import { DEMAND_POINT_SELECTED_COLORS } from "@/lib/configs";
import { formatDateTime } from "@/lib/helpers";

const TOTAL_CARDS = 5;

interface Props {
  selectedPoints: DemandPointSelect[];
}
export const OManagementGraphHistoryStats = ({ selectedPoints }: Props) => {
  const summaryCards = React.useMemo(() => {
    const items = selectedPoints?.slice(0, TOTAL_CARDS);
    return Array.from(
      { length: TOTAL_CARDS },
      (_, i) =>
        items[i] ?? {
          color: DEMAND_POINT_SELECTED_COLORS[i % DEMAND_POINT_SELECTED_COLORS.length],
        },
    );
  }, [selectedPoints]);

  return (
    <Card className="p-4 border-0">
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {summaryCards.map((card, index) => {
          const point = "pointName" in card ? (card as DemandPointSelect) : null;
          const color =
            "color" in card
              ? (card as { color: string }).color
              : DEMAND_POINT_SELECTED_COLORS[index % DEMAND_POINT_SELECTED_COLORS.length];

          return (
            <Card
              key={index}
              className="shadow-sm overflow-hidden py-0 gap-0 bg-slate-50 min-h-[60px]"
            >
              <CardContent className="flex items-stretch p-3 h-full">
                <div
                  className="min-w-1 w-1 rounded-full mr-3 h-full"
                  style={{ backgroundColor: color }}
                />
                {point?.pointName && (
                  <div className="flex flex-col justify-between h-full gap-2">
                    <div>
                      <Body2 className="text-muted-foreground line-clamp-2">
                        {point.pointName}
                      </Body2>
                      <Body2 className="text-muted-foreground">
                        {point.date ? `(${formatDateTime(point.date, "DISPLAY")})` : ""}
                      </Body2>
                    </div>
                    <Subtitle1 className="text-foreground font-bold">{point.unitName}</Subtitle1>
                  </div>
                )}
                <div className="flex-1" />
              </CardContent>
            </Card>
          );
        })}
      </div>
    </Card>
  );
};
