import React from "react";

import type { DemandPointSelect, MGHistoryPointProperty } from "@/types";

import { Body2, Subtitle1 } from "@/components/atoms/a-typography";
import { Card, CardContent } from "@/components/ui/card";
import { DEMAND_POINT_SELECTED_COLORS } from "@/lib/configs";
import { EMPTY_NON_BREAKING_SPACE } from "@/lib/constants";
import { formatDateTime } from "@/lib/helpers";

const TOTAL_CARDS = 5;

interface Props {
  selectedPoints?: DemandPointSelect[];
  pointProperty?: MGHistoryPointProperty[];
}
export const OManagementGraphHistoryStats = ({ selectedPoints, pointProperty }: Props) => {
  const mergedPoints = React.useMemo(() => {
    const points = new Map<number, DemandPointSelect>();
    selectedPoints?.forEach((selectedPoint) => {
      points.set(selectedPoint.pointId, selectedPoint);
    });

    const result: DemandPointSelect[] = (pointProperty ?? [])?.map((point) => {
      const pointCopy = points.get(point.pointId);
      return {
        ...point,
        date: pointCopy?.date,
        isFavorite: pointCopy?.isFavorite ?? false,
        unitName: pointCopy?.unitName ?? "",
        menuItemId: pointCopy?.menuItemId ?? "",
      };
    });

    return result;
  }, [selectedPoints, pointProperty]);
  const summaryCards = React.useMemo(() => {
    const items = mergedPoints?.slice(0, TOTAL_CARDS) ?? [];
    return Array.from({ length: TOTAL_CARDS }, (_, i) => items[i] ?? null);
  }, [mergedPoints]);

  return (
    <Card className="p-4 border-0">
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {summaryCards.map((point, index) => {
          const color = DEMAND_POINT_SELECTED_COLORS[index % DEMAND_POINT_SELECTED_COLORS.length];

          return (
            <Card key={index} className="shadow-sm overflow-hidden py-0 gap-0 bg-slate-50">
              <CardContent className="flex items-stretch p-3 min-h-[60px] h-full">
                <div
                  className="w-1 min-h-[36px] self-stretch rounded-full mr-3 shrink-0"
                  style={{ backgroundColor: color }}
                />
                <div
                  className={`flex flex-col justify-between h-full gap-2 ${!point?.pointName ? "invisible" : ""}`}
                >
                  <div>
                    <Body2 className="text-muted-foreground line-clamp-2">
                      {point?.pointName || EMPTY_NON_BREAKING_SPACE}
                    </Body2>
                    <Body2 className="text-muted-foreground">
                      {point?.date
                        ? `(${formatDateTime(point.date, "DISPLAY")})`
                        : EMPTY_NON_BREAKING_SPACE}
                    </Body2>
                  </div>
                  <Subtitle1 className="text-foreground font-bold">
                    {point?.unitName || EMPTY_NON_BREAKING_SPACE}
                  </Subtitle1>
                </div>
                <div className="flex-1" />
              </CardContent>
            </Card>
          );
        })}
      </div>
    </Card>
  );
};
