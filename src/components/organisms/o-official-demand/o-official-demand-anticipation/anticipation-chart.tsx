import Highcharts from "highcharts";
import HighchartsReact from "highcharts-react-official";
import React from "react";

import {
  getDefaultAnticipationOptions,
  getViewGraphAnticipation,
} from "./anticipation-chart.helper";
import { getAnticipationChartOptions } from "./anticipation-chart.options";

import type { ODAnticipationData } from "@/types";

interface AnticipationChartProps {
  data?: ODAnticipationData;
  chartRef: React.RefObject<HighchartsReact.RefObject | null>;
}

export function AnticipationChart({ data, chartRef }: AnticipationChartProps) {
  const chartData = React.useMemo(() => getViewGraphAnticipation(data), [data]);
  const options = React.useMemo(() => {
    if (!data) {
      return getDefaultAnticipationOptions();
    }
    return getAnticipationChartOptions({
      series: chartData?.series,
      categories: chartData.categories,
    });
  }, [data, chartData]);

  return (
    <div className="h-full">
      <HighchartsReact highcharts={Highcharts} options={options} ref={chartRef} />
    </div>
  );
}
