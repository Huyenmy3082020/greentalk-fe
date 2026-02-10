import { useTranslation } from "react-i18next";

import type { DemandGraphInfoCardsProps } from "@/types/demand.types";

import { Body2, H6, Subtitle1, Caption } from "@/components/atoms/a-typography";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

// Color mappings for predictedDemand card based on alert level
const PREDICTED_LEVEL_COLORS: Record<number, string> = {
  0: "bg-white", // White - Normal
  1: "bg-yellow-100", // Light yellow
  2: "bg-yellow-300", // Dark yellow
  3: "bg-orange-300", // Light orange
  4: "bg-orange-500", // Dark orange
  5: "bg-white", // Red - Danger
};

/**
 * Get background color class for predicted demand card based on alert level
 * @param level - Alert level (0-5)
 * @returns Tailwind background color class
 */
const getPredictedDemandColor = (level: number): string => {
  const normalizedLevel = Math.min(Math.max(level, 0), 5);
  return PREDICTED_LEVEL_COLORS[normalizedLevel];
};

export const ODemandGraphInfoCards = ({
  duration,
  cycleInfo,
  metrics,
  viewImageChangeFlag,
  predictedDemandAlertLevel = 0,
  isCurrentInstantWarning = false,
  unit,
}: DemandGraphInfoCardsProps) => {
  const { t } = useTranslation("demand-graph");

  const timeRange = cycleInfo ? `${cycleInfo.startTime}〜${cycleInfo.endTime}` : "--:--〜--:--";

  const formatValue = (value?: number) => {
    if (value === undefined || value === null) return "---";
    return `${value.toLocaleString()}${unit}`;
  };

  console.log(duration);

  // Check if we're in "past" mode (showing actual/historical data)
  const isPastMode = viewImageChangeFlag === "1";

  // Current instant card color: red if warning (aiValueSum > aiDesiredValueSum), white otherwise
  const currentInstantColor = isCurrentInstantWarning ? "bg-red-500" : "bg-white";

  // Predicted demand card color: gray when past mode, alert-level-based when future mode
  const predictedDemandColor = !isPastMode
    ? "bg-gray-300"
    : getPredictedDemandColor(predictedDemandAlertLevel);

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
        {/* Predicted Demand Card - changes to "Actual Demand" and gray when past mode */}
        <Card className={cn("shadow-sm", predictedDemandColor)}>
          <CardContent className="p-4">
            <Caption className="text-muted-foreground mb-1">
              {isPastMode ? t("actualDemand") : t("predictedDemand")}
            </Caption>
            <H6 className="text-foreground">{formatValue(metrics?.demandAnticipationValueSum)}</H6>
          </CardContent>
        </Card>

        {/* Current Instant Card - red when aiValueSum > aiDesiredValueSum, white otherwise */}
        <Card className={cn("shadow-sm", currentInstantColor)}>
          <CardContent className="p-4">
            <Caption className="text-muted-foreground mb-1">{t("currentInstant")}</Caption>
            <H6 className="text-foreground">
              {viewImageChangeFlag ? "－" : formatValue(metrics?.demandAiValueSum)}
            </H6>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardContent className="p-4">
            <Caption className="text-muted-foreground mb-1">{t("targetDemand")}</Caption>
            <H6 className="text-foreground">{formatValue(metrics?.demandDesiredValueSum || 0)}</H6>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardContent className="p-4">
            <Caption className="text-muted-foreground mb-1">{t("targetInstant")}</Caption>
            <H6 className="text-foreground">
              {viewImageChangeFlag ? "－" : formatValue(metrics?.demandAiDesiredValueSum)}
            </H6>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
