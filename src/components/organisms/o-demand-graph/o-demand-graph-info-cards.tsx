import { useTranslation } from "react-i18next";

import type { DemandGraphInfoCardsProps } from "@/types/demand.types";

import { H6, Subtitle1, Caption, H5 } from "@/components/atoms/a-typography";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

// Color mappings for predictedDemand card based on alert level
const PREDICTED_LEVEL_COLORS: Record<number, string> = {
  0: "bg-white",
  1: "bg-[var(--alarm-1)]",
  2: "bg-[var(--alarm-2)]",
  3: "bg-[var(--alarm-3)]",
  4: "bg-[var(--alarm-4)]",
  5: "bg-white",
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
  // duration,
  cycleInfo,
  metrics,
  viewImageChangeFlag,
  predictedDemandAlertLevel = 0,
  isCurrentInstantWarning = false,
  unit,
}: DemandGraphInfoCardsProps) => {
  const { t } = useTranslation("demand-graph");

  const timeRange = cycleInfo ? `${cycleInfo.startTime}〜${cycleInfo.endTime}` : "--:--〜--:--";

  /**
   * Format a metric value for display.
   * Returns "－" when value is null (all visible points returned null from BE).
   * @param value - Metric value (number, null, or undefined)
   * @returns Formatted string with unit, or "－" for null/undefined
   */
  const formatValue = (value?: number | null) => {
    if (value === undefined || value === null) return "－";
    const formatted = Number.isInteger(value)
      ? String(value)
      : parseFloat(value.toFixed(4)).toString();
    return `${formatted}${unit}`;
  };

  const isPastMode = viewImageChangeFlag === "1";

  const currentInstantColor = isCurrentInstantWarning ? "bg-destructive" : "bg-white";

  const predictedDemandColor = !isPastMode
    ? "bg-muted"
    : getPredictedDemandColor(predictedDemandAlertLevel);

  return (
    <div className="flex flex-col md:flex-row gap-4">
      {/* Demand Cycle Card */}
      <Card className="border-l-4 border-l-primary shadow-sm py-0 w-full md:w-[28%] shrink-0">
        <CardContent className="flex flex-col justify-center h-full">
          <Subtitle1 className="text-foreground mb-4">{t("demandCycle")}</Subtitle1>
          <Subtitle1 className="text-secondary-foreground">
            {cycleInfo?.date ?? t("datePlaceholder")}
          </Subtitle1>
          <H5 className="text-primary">{timeRange}</H5>
        </CardContent>
      </Card>

      {/* Metrics Grid */}
      <div className="flex-1 grid grid-cols-2 gap-4">
        <Card className={cn("shadow-sm h-[80px] py-4", predictedDemandColor)}>
          <CardContent className="">
            <Caption className="text-secondary-foreground mb-1">
              {isPastMode ? t("actualDemand") : t("predictedDemand")}
            </Caption>
            <H6 className="text-foreground">{formatValue(metrics?.demandAnticipationValueSum)}</H6>
          </CardContent>
        </Card>

        {/* Current Instant Card - red when aiValueSum > aiDesiredValueSum, white otherwise */}
        <Card className={cn("shadow-sm h-[80px] py-4", currentInstantColor)}>
          <CardContent className="">
            <Caption className="text-secondary-foreground mb-1">{t("currentInstant")}</Caption>
            <H6 className="text-foreground">
              {viewImageChangeFlag ? "－" : formatValue(metrics?.demandAiValueSum)}
            </H6>
          </CardContent>
        </Card>

        <Card className="shadow-sm h-[80px] py-4">
          <CardContent className="">
            <Caption className="text-secondary-foreground mb-1">{t("targetDemand")}</Caption>
            <H6 className="text-foreground">{formatValue(metrics?.demandDesiredValueSum)}</H6>
          </CardContent>
        </Card>

        <Card className="shadow-sm h-[80px] py-4">
          <CardContent className="">
            <Caption className="text-secondary-foreground mb-1">{t("targetInstant")}</Caption>
            <H6 className="text-foreground">
              {viewImageChangeFlag ? "－" : formatValue(metrics?.demandAiDesiredValueSum)}
            </H6>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
