import Highcharts from "highcharts";
import HighchartsReact from "highcharts-react-official";
import React from "react";

import {
  getDefaultAnticipationOptions,
  getViewGraphAnticipation,
} from "../o-official-demand.helper";

import { getAnticipationChartOptions } from "./anticipation-chart.options";

import type { ODAnticipationData } from "@/types";

interface AnticipationChartProps {
  data: ODAnticipationData | null;
}

export function AnticipationChart({ data }: AnticipationChartProps) {
  const chartRef = React.useRef<HighchartsReact.RefObject>(null);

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

  React.useEffect(() => {
    if (chartRef?.current?.chart) {
      chartRef.current.chart.reflow();
    }
  }, []);

  return (
    <div className="h-full">
      <HighchartsReact highcharts={Highcharts} options={options} ref={chartRef} />
    </div>
  );
}
