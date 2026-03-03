import { useMemo } from "react";
import { useTranslation } from "react-i18next";

import type { DemandGraphInfoCardsProps } from "@/types/demand.types";

import { H6, Subtitle1, H5, Body2 } from "@/components/atoms/a-typography";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

// Background color mappings for predictedDemand card based on alert level
const PREDICTED_LEVEL_BG: Record<number, string> = {
  0: "white",
  1: "var(--alarm-1)",
  2: "var(--alarm-2)",
  3: "var(--alarm-3)",
  4: "var(--alarm-4)",
  5: "var(--muted)",
};

// Left bar color (CSS value) for predictedDemand card based on alert level
const PREDICTED_LEVEL_BAR: Record<number, string> = {
  0: "transparent",
  1: "var(--alarm-1)",
  2: "var(--alarm-2)",
  3: "var(--alarm-3)",
  4: "var(--alarm-4)",
  5: "transparent",
};

/**
 * Get bar color and background style for predicted demand card
 * @param level - Alert level (0-5)
 * @returns Object with bar CSS value and bg inline style
 */
const getPredictedDemandStyles = (level: number) => {
  const normalizedLevel = Math.min(Math.max(level, 0), 5); // min: 0, max: 5
  const bar = PREDICTED_LEVEL_BAR[normalizedLevel];
  const bgColor = PREDICTED_LEVEL_BG[normalizedLevel];
  const isNormal = normalizedLevel === 0 || normalizedLevel === 5;
  return {
    bar,
    bgStyle: {
      backgroundColor: isNormal ? bgColor : `color-mix(in srgb, ${bar} 10%, white)`,
    },
  };
};

export const ODemandGraphInfoCards = ({
  // duration,
  cycleInfo,
  metrics,
  viewImageChangeFlag,
  predictedDemandAlertLevel = 0,
  isCurrentInstantWarning = false,
  isNewCycle = false,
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

  const hasInstantData =
    metrics?.demandAiValueSum !== null && metrics?.demandAiValueSum !== undefined;
  const currentInstantBg =
    isCurrentInstantWarning && hasInstantData
      ? "color-mix(in srgb, var(--alarm-4) 10%, white)"
      : undefined;
  const currentInstantBar =
    isCurrentInstantWarning && hasInstantData ? "var(--alarm-4)" : "transparent";

  // Only apply alert colors when there is actual data to display
  const hasMetricData =
    metrics?.demandAnticipationValueSum !== null &&
    metrics?.demandAnticipationValueSum !== undefined;

  const predictedDemandStyles = useMemo(
    () => getPredictedDemandStyles(hasMetricData ? predictedDemandAlertLevel : 0),
    [hasMetricData, predictedDemandAlertLevel],
  );

  return (
    <div className="flex flex-col md:flex-row gap-4">
      {/* Demand Cycle Card */}
      <Card className="border-l-4 border-l-primary shadow-sm lg:py-0 py-4 w-full md:w-[28%] shrink-0">
        <CardContent className="flex flex-col justify-center h-full">
          <Subtitle1 className="text-foreground mb-4">{t("demandCycle")}</Subtitle1>
          <Subtitle1 className="text-secondary-foreground">
            {cycleInfo?.date ?? t("datePlaceholder")}
          </Subtitle1>
          <H5 className="text-primary text-xl lg:text-2xl">{timeRange}</H5>
        </CardContent>
      </Card>

      {/* Metrics Grid */}
      <div className="flex-1 grid grid-cols-2 gap-4">
        <Card
          className={cn("shadow-sm overflow-hidden h-[80px] py-1 gap-0 border")}
          style={{
            ...predictedDemandStyles.bgStyle,
            borderColor: predictedDemandStyles.bar,
          }}
        >
          <CardContent className="flex items-stretch p-3">
            <div
              className="w-1 rounded-full mr-3"
              style={{ backgroundColor: predictedDemandStyles.bar }}
            />
            <div className="flex flex-col justify-center">
              <Body2 className="text-muted-foreground">
                {isPastMode || isNewCycle ? t("actualDemand") : t("predictedDemand")}
              </Body2>
              <H6 className="text-foreground font-bold">
                {formatValue(metrics?.demandAnticipationValueSum)}
              </H6>
            </div>
            <div className="flex-1" />
          </CardContent>
        </Card>

        {/* Current Instant Card - red when aiValueSum > aiDesiredValueSum, white otherwise */}
        <Card
          className={cn("shadow-sm overflow-hidden h-[80px] py-1 gap-0 border")}
          style={{
            backgroundColor: currentInstantBg,
            borderColor: currentInstantBar,
          }}
        >
          <CardContent className="flex items-stretch p-3">
            <div className="w-1 rounded-full mr-3" style={{ backgroundColor: currentInstantBar }} />
            <div className="flex flex-col justify-center">
              <Body2 className="text-muted-foreground">{t("currentInstant")}</Body2>
              <H6 className="text-foreground font-bold">
                {viewImageChangeFlag ? "－" : formatValue(metrics?.demandAiValueSum)}
              </H6>
            </div>
            <div className="flex-1" />
          </CardContent>
        </Card>

        <Card className="shadow-sm overflow-hidden h-[80px] py-1">
          <CardContent className="flex items-stretch p-3">
            {/* <div
              className="w-1 rounded-full mr-3"
              style={{ backgroundColor: "var(--muted-foreground)" }}
            /> */}
            <div className="flex flex-col justify-center pl-4">
              <Body2 className="text-muted-foreground">{t("targetDemand")}</Body2>
              <H6 className="text-foreground font-bold">
                {formatValue(metrics?.demandDesiredValueSum)}
              </H6>
            </div>
            <div className="flex-1" />
          </CardContent>
        </Card>

        <Card className="shadow-sm overflow-hidden h-[80px] py-1">
          <CardContent className="flex items-stretch p-3">
            {/* <div
              className="w-1 rounded-full mr-3"
              style={{ backgroundColor: "var(--muted-foreground)" }}
            /> */}
            <div className="flex flex-col justify-center pl-4">
              <Body2 className="text-muted-foreground">{t("targetInstant")}</Body2>
              <H6 className="text-foreground font-bold">
                {viewImageChangeFlag ? "－" : formatValue(metrics?.demandAiDesiredValueSum)}
              </H6>
            </div>
            <div className="flex-1" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
