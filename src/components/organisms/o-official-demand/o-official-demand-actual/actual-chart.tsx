import Highcharts from "highcharts";
import HighchartsReact from "highcharts-react-official";
import React from "react";
import { useTranslation } from "react-i18next";

import { getActualChartOptions } from "./actual-chart-options";
import {
  getActualChartSeries,
  getDefaultActualOptions,
  getDefaultLegendVisibility,
} from "./actual-chart.helper";

import type { ODActualData, ODActualLegendVisibility } from "@/types";

import { DATE_FORMATS } from "@/lib/configs";
import { formatDateTime } from "@/lib/format";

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

  const [legendVisibility, setLegendVisibility] = React.useState<ODActualLegendVisibility>(
    getDefaultLegendVisibility(),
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
      const hour = formatDateTime(`2026-02-06 ${actual}`, DATE_FORMATS.HOUR_FORMAT);
      const minute = formatDateTime(`2026-02-06 ${actual}`, DATE_FORMATS.MINUTE_FORMAT);
      return Number(minute) !== 0
        ? `${hour}${t("actual.hour")}${minute}`
        : `${hour}${t("actual.hour")}`;
    });
  }, [t, data?.arrayActualHH]);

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
      categories,
      series: highchartsSeries,
      onLegendItemClick: handleLegendItemClick,
    });
  }, [data, categories, highchartsSeries, handleLegendItemClick]);

  React.useEffect(() => {
    if (data) {
      setLegendVisibility(getDefaultLegendVisibility());
    }
  }, [data]);

  return (
    <div className="h-fulll">
      <HighchartsReact highcharts={Highcharts} options={chartOptions} ref={ref} />
    </div>
  );
};
