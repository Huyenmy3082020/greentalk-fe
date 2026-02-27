import type { DemandComputedSums } from "./demand-helper";
import type { DemandTimeResponse } from "@/types";
import type Highcharts from "highcharts";
import type { TFunction } from "i18next";

import { DEMAND_POINT_SELECTED_COLORS } from "@/lib/configs/color";

interface GetDemandGraphSeriesOptions {
  t: TFunction;
  data?: DemandTimeResponse;
  computedSums?: DemandComputedSums;
  /** Visibility state for each point (from React state) – keeps Highcharts in sync after chart.update() */
  visiblePoints?: boolean[];
  /** Number of currently visible points (used for sum data visibility) */
  visiblePointCount?: number;
  /** Visibility state for each alert line (4 levels) */
  visibleAlertLines?: boolean[];
}

/**
 * Build the Highcharts series array for the demand graph.
 * Includes measurement point columns, sum lines (predicted, target, instant), and alert level lines.
 * @param options - Configuration including data, computed sums, and visibility states
 * @returns Array of Highcharts series options
 */
export const getDemandGraphSeries = ({
  t,
  data,
  computedSums,
  visiblePoints,
  visiblePointCount,
  visibleAlertLines,
}: GetDemandGraphSeriesOptions): Highcharts.SeriesOptionsType[] => {
  if (!data || !computedSums) return [];

  const series: Highcharts.SeriesOptionsType[] = [];
  const stackGroup = "demand";

  const pointNames = data.arrayPointName || [];
  const piArrays = [
    data.arrayPiValue1,
    data.arrayPiValue2,
    data.arrayPiValue3,
    data.arrayPiValue4,
    data.arrayPiValue5,
  ];

  for (let i = 0; i < pointNames.length; i++) {
    const piData = piArrays[i] ?? [];
    // Sync visibility with React state to prevent Highcharts from resetting after chart.update()
    const isVisible = visiblePoints !== undefined ? (visiblePoints[i] ?? true) : true;
    series.push({
      name: pointNames[i],
      type: "column",
      data: piData.map((v) => v ?? 0),
      color: DEMAND_POINT_SELECTED_COLORS[i % DEMAND_POINT_SELECTED_COLORS.length],
      stack: stackGroup,
      legendIndex: i + 1,
      visible: isVisible,
    });
  }

  // When no points are enabled, pass empty data for sum series
  const hasSumData = (visiblePointCount ?? 0) > 0;

  // 2a. Predicted Demand (Anticipation Sum) — Column
  series.push({
    name: t("demand-graph:predictedDemand"),
    type: "column",
    data: hasSumData ? computedSums.aryDemandAnticipationSum.map((v) => v ?? 0) : [],
    color: "var(--color-sky-200)",
    stack: stackGroup,
    legendIndex: pointNames.length + 1,
  });

  // 2b. Target Demand Sum (Desired) — Spline
  series.push({
    name: t("demand-graph:targetDemandShort"),
    type: "spline",
    data: hasSumData ? computedSums.aryDemandDesiredSum.map((v) => v ?? 0) : [],
    color: "var(--color-sky-400)",
    marker: { symbol: "diamond", radius: 5 },
    legendIndex: pointNames.length + 2,
  });

  // 2c. Instant Value Sum (Ai Value) — Spline
  series.push({
    name: t("demand-graph:instantValue"),
    type: "spline",
    data: hasSumData ? computedSums.aryDemandAiValueSum.map((v) => v ?? 0) : [],
    color: "var(--color-blue-600)",
    marker: { symbol: "square", radius: 5 },
    legendIndex: pointNames.length + 3,
  });

  const showAlertLevels = visiblePointCount === 1;

  const alertConfigs = [
    {
      key: "aryAlertLv1ValueSum" as const,
      name: t("detail.alarmSettings.alarmLevel1"),
      color: "var(--alarm-1)",
      marker: "diamond" as const,
    },
    {
      key: "aryAlertLv2ValueSum" as const,
      name: t("detail.alarmSettings.alarmLevel2"),
      color: "var(--alarm-2)",
      marker: "triangle-down" as const,
    },
    {
      key: "aryAlertLv3ValueSum" as const,
      name: t("detail.alarmSettings.alarmLevel3"),
      color: "var(--alarm-3)",
      marker: "square" as const,
    },
    {
      key: "aryAlertLv4ValueSum" as const,
      name: t("detail.alarmSettings.alarmLevel4"),
      color: "var(--alarm-4)",
      marker: "triangle" as const,
    },
  ];

  for (const [idx, config] of alertConfigs.entries()) {
    const isAlertVisible = visibleAlertLines ? visibleAlertLines[idx] : showAlertLevels;
    series.push({
      name: config.name,
      type: "line",
      data: hasSumData ? computedSums[config.key].map((v) => v ?? 0) : [],
      color: config.color,
      marker: { symbol: config.marker, radius: 4 },
      dashStyle: "Solid",
      visible: isAlertVisible,
      showInLegend: true,
      legendIndex: pointNames.length + 4 + idx,
    });
  }

  return series;
};
