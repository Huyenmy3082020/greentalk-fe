import React from "react";
import { useTranslation } from "react-i18next";
import { useShallow } from "zustand/shallow";

import { ASelect } from "@/components/atoms/a-select/a-select";
import { Body2, Subtitle1 } from "@/components/atoms/a-typography";
import { Card, CardContent } from "@/components/ui/card";
import { DEMAND_POINT_SELECTED_COLORS } from "@/lib/configs";
import { MAX_SELECTED_POINTS_MANAGEMENT } from "@/lib/constants";
import { useMGRealTimeStore } from "@/stores";
import {
  MGRealTimeScaleMode,
  MGRealTimeTickMode,
  type MGRealtimeGraphInfoResponse,
  type MGRealtimePointProperty,
  type MGRealTimeScaleModeType,
  type MGRealTimeTickModeType,
} from "@/types";

interface Props {
  data?: MGRealtimeGraphInfoResponse;
}
export const OManagementRealtimeStats = ({ data }: Props) => {
  const { t } = useTranslation("management-graph");

  const { scaleMode, tickMode, setScaleMode, setTickMode } = useMGRealTimeStore(
    useShallow((state) => ({
      scaleMode: state.scaleMode,
      tickMode: state.tickMode,

      setScaleMode: state.setScaleMode,
      setTickMode: state.setTickMode,
    })),
  );

  const summaryCards = React.useMemo(() => {
    const items = data?.pointProperties?.slice(0, MAX_SELECTED_POINTS_MANAGEMENT) ?? [];
    return Array.from(
      { length: MAX_SELECTED_POINTS_MANAGEMENT },
      (_, i) =>
        items[i] ?? {
          color: DEMAND_POINT_SELECTED_COLORS[i % DEMAND_POINT_SELECTED_COLORS.length],
        },
    );
  }, [data]);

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
        {summaryCards.map((card, index) => {
          const point = "pointName" in card ? (card as MGRealtimePointProperty) : null;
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
                <div className="w-1 rounded-full mr-3 h-full" style={{ backgroundColor: color }} />
                {point?.pointName && (
                  <div className="flex flex-col justify-between h-full gap-2">
                    <Body2 className="text-muted-foreground line-clamp-1">{point.pointName}</Body2>
                    <Subtitle1 className="text-foreground font-bold">{point.unitName}</Subtitle1>
                  </div>
                )}
                <div className="flex-1" />
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="bg-slate-50 rounded-xl px-4 py-3 flex flex-col md:flex-row gap-4">
        <ASelect
          label={t("scale")}
          options={scaleOptions}
          value={scaleMode}
          onChange={(value) => setScaleMode(value as MGRealTimeScaleModeType)}
          className="bg-slate-50"
          classNames={{
            label: "bg-slate-50!",
          }}
        />
        <ASelect
          label={t("axisTick")}
          options={tickOptions}
          value={tickMode}
          onChange={(value) => setTickMode(value as MGRealTimeTickModeType)}
          className="bg-slate-50"
          classNames={{
            label: "bg-slate-50!",
          }}
        />
      </div>
    </Card>
  );
};
