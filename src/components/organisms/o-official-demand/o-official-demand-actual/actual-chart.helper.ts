import { subDays, subMonths, subWeeks, subYears } from "date-fns";

import { getYesterday } from "@/lib/helpers";
import {
  ComparisonDate,
  ODActualSeriesOrder,
  ODChartColor,
  type ODActualChartSeries,
  type ComparisonDateItem,
  type ODActualData,
  type ODActualLegendVisibility,
} from "@/types";

const COMPARISON_DATE_LENGTH = 5;

export const getActualChartSeries = (
  data: ODActualData,
  legendVisibility: ODActualLegendVisibility,
  labels: { today: string; target: string },
): ODActualChartSeries[] => {
  const seriesWithoutVisibility: Omit<ODActualChartSeries, "visible">[] = [];

  const comparisons = [
    {
      id: ODActualSeriesOrder.today,
      color: ODChartColor.actualToday,
      symbol: "square",
    },
    {
      id: ODActualSeriesOrder.compare_1,
      color: ODChartColor.actualCompare1,
      symbol: "diamond",
    },
    {
      id: ODActualSeriesOrder.compare_2,
      color: ODChartColor.actualCompare2,
      symbol: "square",
    },
    {
      id: ODActualSeriesOrder.compare_3,
      color: ODChartColor.actualCompare3,
      symbol: "triangle",
    },
    {
      id: ODActualSeriesOrder.compare_4,
      color: ODChartColor.actualCompare4,
      symbol: "triangle-down",
    },
    {
      id: ODActualSeriesOrder.compare_5,
      color: ODChartColor.actualCompare5,
      symbol: "circle",
    },
  ];

  data.dailyData.forEach((item, index) => {
    // ===== Series 0: today (Bar) =====
    if (index === 0 && item.values && item.values.length > 0) {
      seriesWithoutVisibility.push({
        id: ODActualSeriesOrder.today,
        type: "column",
        name: labels.today,
        color: comparisons[index]?.color,
        data: item.values ?? [],
        marker: {
          symbol: comparisons[index]?.symbol,
        },
      });
    }

    // ===== Series 2->N: today (line) =====
    if (index !== 0 && item.values && item.values.length > 0) {
      seriesWithoutVisibility.push({
        id: comparisons[index]?.id ?? index,
        type: "line",
        name: item.date,
        color: comparisons[index]?.color,
        data: item.values ?? [],
        marker: {
          symbol: comparisons[index]?.symbol,
          lineWidth: 2,
          lineColor: comparisons[index]?.color,
          fillColor: comparisons[index]?.color,
          height: 8,
          width: 8,
          enabled: true,
        },
      });
    }
  });

  // ===== Series 1: Target (Line) =====
  if (data.arrayDesiredValueActual && data.arrayDesiredValueActual.length > 0) {
    seriesWithoutVisibility.splice(1, 0, {
      id: ODActualSeriesOrder.target,
      type: "line",
      name: labels.target,
      color: ODChartColor.actualTarget,
      data: data.arrayDesiredValueActual,
      marker: {
        symbol: "circle",
        lineWidth: 2,
        lineColor: ODChartColor.actualTarget,
        fillColor: ODChartColor.actualTarget,
        height: 8,
        width: 8,
        enabled: true,
      },
    });
  }

  return seriesWithoutVisibility.map((series, index) => ({
    ...series,
    id: index,
    visible: legendVisibility[index] ?? true,
  }));
};

export const getDefaultActualOptions = (): Highcharts.Options => ({
  credits: { enabled: false },
  chart: { height: 170 },
  title: { text: "" },
  series: [],
});

export const dateSection = [
  { label: "comparison.dayBefore", calc: (d: Date) => subDays(d, 1) },
  { label: "comparison.oneWeekAgo", calc: (d: Date) => subWeeks(d, 1) },
  { label: "comparison.oneMonthAgo", calc: (d: Date) => subMonths(d, 1) },
  { label: "comparison.threeMonthsAgo", calc: (d: Date) => subMonths(d, 3) },
  { label: "comparison.oneYearAgo", calc: (d: Date) => subYears(d, 1) },
];

export const getDefaultComparisonDates = (): ComparisonDateItem[] => {
  return Array.from({ length: COMPARISON_DATE_LENGTH }).map((_, index) => {
    const yesterday = getYesterday();
    return {
      id: String(index),
      enabled: false,
      type: ComparisonDate.SECTION,
      dateSection: undefined,
      dateSpecified: yesterday,
    };
  });
};
