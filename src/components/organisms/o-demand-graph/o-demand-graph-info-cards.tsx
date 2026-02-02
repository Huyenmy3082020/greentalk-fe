import { useTranslation } from "react-i18next";

import type { DemandGraphInfoCardsProps } from "./o-demand-graph.types";

import { Body2, H6, Subtitle1, Caption } from "@/components/atoms/a-typography";
import { Card, CardContent } from "@/components/ui/card";

export const ODemandGraphInfoCards = ({
  duration,
  cycleInfo,
  metrics,
}: DemandGraphInfoCardsProps) => {
  const { t } = useTranslation("demand-graph");

  const timeRange = cycleInfo ? `${cycleInfo.startTime}〜${cycleInfo.endTime}` : "--:--〜--:--";

  const formatValue = (value?: number) => {
    if (value === undefined) return "---";
    return `${value.toLocaleString()}kWh`;
  };

  console.log(duration);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {/* Demand Cycle Card */}
      <Card className="border-l-4 border-l-primary shadow-sm">
        <CardContent className="p-4 flex flex-col justify-center h-full">
          <Subtitle1 className="text-muted-foreground mb-1">{t("demandCycle")}</Subtitle1>
          <Body2 className="text-foreground">{cycleInfo?.date ?? "----年--月--日"}</Body2>
          <H6 className="text-primary">{timeRange}</H6>
        </CardContent>
      </Card>

      {/* Metrics Grid */}
      <div className="md:col-span-2 grid grid-cols-2 gap-4">
        <Card className="shadow-sm">
          <CardContent className="p-4">
            <Caption className="text-muted-foreground mb-1">{t("predictedDemand")}</Caption>
            <H6 className="text-foreground">{formatValue(metrics?.predictedDemand)}</H6>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardContent className="p-4">
            <Caption className="text-muted-foreground mb-1">{t("currentInstant")}</Caption>
            <H6 className="text-foreground">{formatValue(metrics?.currentInstant)}</H6>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardContent className="p-4">
            <Caption className="text-muted-foreground mb-1">{t("targetDemand")}</Caption>
            <H6 className="text-foreground">{formatValue(metrics?.targetDemand)}</H6>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardContent className="p-4">
            <Caption className="text-muted-foreground mb-1">{t("targetInstant")}</Caption>
            <H6 className="text-foreground">{formatValue(metrics?.targetInstant)}</H6>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
