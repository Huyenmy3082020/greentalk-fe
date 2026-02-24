import Highcharts from "highcharts";
import React from "react";
import { useTranslation } from "react-i18next";

import { getActualChartOptions } from "./actual-chart-options";
import { getActualChartSeries, getDefaultActualOptions } from "./actual-chart.helper";

import type { ODActualData, ODActualLegendVisibility } from "@/types";
import type HighchartsReact from "highcharts-react-official";

import { AChartWrapper } from "@/components/atoms/a-chart";
import { formatDateTime } from "@/lib/helpers";

interface Props {
  data?: ODActualData;
  chartLabels: {
    today: string;
    target: string;
  };
  ref: React.RefObject<HighchartsReact.RefObject | null>;
}
export const ActualChart = ({ data, chartLabels, ref }: Props) => {
  const { t } = useTranslation("official-demand");

  const buildDefaultLegendVisibility = React.useCallback((seriesCount: number) => {
    const legend: ODActualLegendVisibility = {};
    for (let index = 0; index < seriesCount; index++) {
      legend[index] = true;
    }
    return legend;
  }, []);

  const totalSeriesCount = React.useMemo(() => {
    if (!data) return 0;

    const comparisonCount = data.dailyData
      .slice(1)
      .filter((item) => item.values && item.values.length > 0).length;
    const hasToday = (data.dailyData[0]?.values?.length ?? 0) > 0;
    const hasTarget = (data.arrayDesiredValueActual?.length ?? 0) > 0;

    return Number(hasToday) + Number(hasTarget) + comparisonCount;
  }, [data]);

  const previousPointIdRef = React.useRef<number | undefined>(undefined);

  const [legendVisibility, setLegendVisibility] = React.useState<ODActualLegendVisibility>(() =>
    buildDefaultLegendVisibility(totalSeriesCount),
  );

  const highchartsSeries = React.useMemo((): Highcharts.SeriesOptionsType[] => {
    if (!data) return [];
    const series = getActualChartSeries(data, legendVisibility, chartLabels);
    return series.map((s, index) => ({
      type: s.type,
      name: s.name,
      color: s.color,
      data: s.data,
      visible: s.visible,
      index: index,
      marker: { ...s.marker },
    }));
  }, [data, chartLabels, legendVisibility]);

  const categories = React.useMemo(() => {
    return data?.arrayActualHH?.map((actual) => {
      const hour = formatDateTime(`2026-02-06 ${actual}`, "HOUR");
      const minute = formatDateTime(`2026-02-06 ${actual}`, "MINUTE");
      return Number(minute) !== 0
        ? `${hour}${t("hour")}${minute}${t("minute")}`
        : `${hour}${t("hour")}`;
    });
  }, [t, data?.arrayActualHH]);

  const handleLegendItemClick = React.useCallback((seriesIndex: number): boolean => {
    setLegendVisibility((prev) => {
      const newVisibility = { ...prev };
      newVisibility[seriesIndex] = !(prev[seriesIndex] ?? true);
      return newVisibility;
    });
    return false;
  }, []);

  const chartOptions: Highcharts.Options = React.useMemo(() => {
    if (!data) {
      return getDefaultActualOptions();
    }
    return getActualChartOptions({
      data,
      categories,
      series: highchartsSeries,
      onLegendItemClick: handleLegendItemClick,
    });
  }, [data, categories, highchartsSeries, handleLegendItemClick]);

  React.useEffect(() => {
    if (!data) return;

    setLegendVisibility((prev) => {
      const isPointChanged = previousPointIdRef.current !== data.pointId;
      previousPointIdRef.current = data.pointId;

      if (isPointChanged) {
        return buildDefaultLegendVisibility(totalSeriesCount);
      }

      const nextLegendVisibility: ODActualLegendVisibility = {};
      for (let index = 0; index < totalSeriesCount; index++) {
        nextLegendVisibility[index] = prev[index] ?? true;
      }
      return nextLegendVisibility;
    });
  }, [data, totalSeriesCount, buildDefaultLegendVisibility]);

  return (
    <div className="h-full">
      <AChartWrapper highcharts={Highcharts} options={chartOptions} chartRef={ref} />
    </div>
  );
};
