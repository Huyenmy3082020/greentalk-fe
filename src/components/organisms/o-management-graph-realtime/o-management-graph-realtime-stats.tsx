import React from "react";
import { useTranslation } from "react-i18next";

import { DEFAULT_GRAPH_COLORS } from "./o-management-graph-realtime.constants";

import { ASelect } from "@/components/atoms/a-select";
import { AStat } from "@/components/atoms/a-stat/a-stat";
import { Card } from "@/components/ui/card";
import { EMPTY_DATA, MAX_SELECTED_POINTS_MANAGEMENT } from "@/lib/constants";
import { cn } from "@/lib/utils";
import {
  MGRealTimeScaleMode,
  MGRealTimeTickMode,
  type DemandPointSelect,
  type MGRealTimeScaleModeType,
  type MGRealTimeTickModeType,
} from "@/types";

interface Props {
  activePoints: DemandPointSelect[];
  scaleMode: MGRealTimeScaleModeType;
  tickMode: MGRealTimeTickModeType;
  onChangeScaleMode: (scaleMode: MGRealTimeScaleModeType) => void;
  onChangeTickMode: (tickMode: MGRealTimeTickModeType) => void;
}

export const OManagementGraphRealtimeStats = ({
  activePoints,
  scaleMode,
  tickMode,
  onChangeScaleMode,
  onChangeTickMode,
}: Props) => {
  const { t } = useTranslation("management-graph");

  const summaryCards = React.useMemo(() => {
    const items = activePoints.slice(0, MAX_SELECTED_POINTS_MANAGEMENT);
    const fallback = Array.from({
      length: Math.max(0, MAX_SELECTED_POINTS_MANAGEMENT - items.length),
    }).map(() => null);
    return [...items, ...fallback];
  }, [activePoints]);

  const scaleOptions = React.useMemo(
    () => [
      { value: MGRealTimeScaleMode.AUTO, label: t("scaleAuto") },
      { value: MGRealTimeScaleMode.MANUAL, label: t("scaleManual") },
    ],
    [t],
  );

  const tickOptions = React.useMemo(
    () => [
      { value: MGRealTimeTickMode.POINT, label: t("axisPoint") },
      { value: MGRealTimeTickMode.UNIT, label: t("axisUnit") },
    ],
    [t],
  );

  return (
    <Card className="p-4 border-none">
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {summaryCards.map((point, index) => (
          <AStat
            label={point?.pointName ?? EMPTY_DATA}
            value={point?.unitName}
            key={index}
            className={cn(
              "border border-gray-200 bg-slate-50 rounded-lg p-2 flex items-center gap-4",
              !point && "opacity-50",
            )}
            lineColor={DEFAULT_GRAPH_COLORS[index % DEFAULT_GRAPH_COLORS.length]}
            classNames={{
              label: "text-slate-400",
            }}
          />
        ))}
      </div>

      <div className="bg-slate-50 rounded-xl px-4 py-3 flex flex-col md:flex-row gap-4">
        <ASelect
          label={t("scale")}
          options={scaleOptions}
          value={scaleMode}
          onChange={(value) => onChangeScaleMode(value as MGRealTimeScaleModeType)}
          className="bg-slate-50"
          classNames={{
            label: "bg-slate-50!",
          }}
        />
        <ASelect
          label={t("axisTick")}
          options={tickOptions}
          value={tickMode}
          onChange={(value) => onChangeTickMode(value as MGRealTimeTickModeType)}
          className="bg-slate-50"
          classNames={{
            label: "bg-slate-50!",
          }}
        />
      </div>
    </Card>
  );
};
