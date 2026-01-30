import Highcharts from "highcharts";
import HighchartsReact from "highcharts-react-official";
import React from "react";

import {
  getActualChartSeries,
  getDefaultActualOptions,
  getDefaultLegendVisibility,
} from "../o-official-demand.helper";

import { getActualChartOptions } from "./actual-chart-options";

import type { ODActualData, ODActualLegendVisibility } from "@/types";

interface Props {
  data: ODActualData | null;
}
export const ActualChart = ({ data }: Props) => {
  const chartRef = React.useRef<HighchartsReact.RefObject>(null);

  const [legendVisibility, setLegendVisibility] = React.useState<ODActualLegendVisibility>(
    getDefaultLegendVisibility(),
  );

  const chartLabels = React.useMemo(
    () => ({
      today: "今日",
      target: "目標値",
    }),
    [],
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

  const handleLegendItemClick = React.useCallback((seriesIndex: number): boolean => {
    setLegendVisibility((prev) => {
      const newVisibility = { ...prev };
      newVisibility[seriesIndex] = !prev[seriesIndex];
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
      series: highchartsSeries,
      onLegendItemClick: handleLegendItemClick,
    });
  }, [data, highchartsSeries, handleLegendItemClick]);

  React.useEffect(() => {
    if (data) {
      setLegendVisibility(getDefaultLegendVisibility());
    }
  }, [data]);

  React.useEffect(() => {
    const chart = chartRef.current?.chart;
    if (!chart) return;
    chart.reflow();
  }, []);

  return (
    <div className="h-fulll">
      <HighchartsReact highcharts={Highcharts} options={chartOptions} ref={chartRef} />
    </div>
  );
};
