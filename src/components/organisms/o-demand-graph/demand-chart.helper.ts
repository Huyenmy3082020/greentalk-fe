import type { DemandComputedSums } from "./demand-helper";
import type { DemandTimeResponse } from "@/types";
import type Highcharts from "highcharts";
import type { TFunction } from "i18next";

export const getDemandGraphSeries = (
  t: TFunction,
  data?: DemandTimeResponse,
  computedSums?: DemandComputedSums,
): Highcharts.SeriesOptionsType[] => {
  if (!data || !computedSums) return [];

  // Only show series that have at least one non-zero value
  const hasNonZeroData = (arr: number[]) => arr.length > 0 && arr.some((v) => v !== 0);

  const series: Highcharts.SeriesOptionsType[] = [];

  // Used for stacking Actual and Predicted
  const stackGroup = "demand";

  // 1. Stacked Column - Actual Demand Sum (Pi Value) - Bottom
  if (hasNonZeroData(computedSums.aryDemandPiValueSum)) {
    series.push({
      name: t("demand-graph:actualDemand"),
      type: "column",
      data: computedSums.aryDemandPiValueSum.map((v) => v ?? 0),
      color: "#3b82f6", // Blue
      stack: stackGroup,
      legendIndex: 1,
    });
  }

  // 2. Stacked Column - Predicted Demand Sum (Anticipation) - Hat/Top
  if (hasNonZeroData(computedSums.aryDemandAnticipationSum)) {
    series.push({
      name: t("demand-graph:predictedDemand"),
      type: "column",
      data: computedSums.aryDemandAnticipationSum.map((v) => v ?? 0),
      color: "#bae6fd", // Light Blue
      stack: stackGroup,
      legendIndex: 2,
    });
  }

  // 3. Line Chart - Target Demand Sum (Desired)
  if (hasNonZeroData(computedSums.aryDemandDesiredSum)) {
    series.push({
      name: t("demand-graph:targetDemandShort"),
      type: "spline",
      data: computedSums.aryDemandDesiredSum.map((v) => v ?? 0),
      color: "#38bdf8", // Sky Blue
      marker: { symbol: "diamond", radius: 5 },
      legendIndex: 3,
    });
  }

  // 4. Line Chart - Instant Value Sum (Ai Value)
  if (computedSums.aryDemandAiValueSum.length > 0) {
    series.push({
      name: t("demand-graph:instantValue"),
      type: "spline",
      data: computedSums.aryDemandAiValueSum.map((v) => v ?? 0),
      color: "#2563eb", // Darker Blue
      marker: { symbol: "square", radius: 5 },
      legendIndex: 4,
    });
  }

  // 5. Alarm Levels (1-4)
  if (hasNonZeroData(computedSums.aryAlertLv1ValueSum)) {
    series.push({
      name: t("detail.alarmSettings.alarmLevel1"),
      type: "line",
      data: computedSums.aryAlertLv1ValueSum.map((v) => v ?? 0),
      color: "#facc15", // Yellow
      marker: { symbol: "diamond", radius: 4 },
      dashStyle: "Solid",
      legendIndex: 5,
    });
  }
  if (hasNonZeroData(computedSums.aryAlertLv2ValueSum)) {
    series.push({
      name: t("detail.alarmSettings.alarmLevel2"),
      type: "line",
      data: computedSums.aryAlertLv2ValueSum.map((v) => v ?? 0),
      color: "#f97316", // Orange
      marker: { symbol: "triangle-down", radius: 4 },
      legendIndex: 6,
    });
  }
  if (hasNonZeroData(computedSums.aryAlertLv3ValueSum)) {
    series.push({
      name: t("detail.alarmSettings.alarmLevel3"),
      type: "line",
      data: computedSums.aryAlertLv3ValueSum.map((v) => v ?? 0),
      color: "#ea580c", // Dark Orange
      marker: { symbol: "square", radius: 4 },
      legendIndex: 7,
    });
  }
  if (hasNonZeroData(computedSums.aryAlertLv4ValueSum)) {
    series.push({
      name: t("detail.alarmSettings.alarmLevel4"),
      type: "line",
      data: computedSums.aryAlertLv4ValueSum.map((v) => v ?? 0),
      color: "#ef4444", // Red
      marker: { symbol: "triangle", radius: 4 },
      legendIndex: 8,
    });
  }

  return series;
};
