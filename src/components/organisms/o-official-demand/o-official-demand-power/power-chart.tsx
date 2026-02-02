import Highcharts from "highcharts/highstock";
import HighchartsReact from "highcharts-react-official";
import React from "react";

import { getPowerChartOptions } from "./power-chart-options";
import { getDefaultPowerChartOptions, processPowerData } from "./power-chart.helper";

import type { ODPowerData } from "@/types";

interface Props {
  data: ODPowerData | null;
  timingHourly?: number;
}

export const PowerChart = ({ data, timingHourly = 30 }: Props) => {
  const chartRef = React.useRef<HighchartsReact.RefObject>(null);

  const processedData = React.useMemo(() => {
    if (!data) return null;
    return processPowerData(data, timingHourly);
  }, [data, timingHourly]);

  const options: Highcharts.Options = React.useMemo(() => {
    if (!processedData) return getDefaultPowerChartOptions();
    return getPowerChartOptions({ data, processedData });
  }, [data, processedData]);

  return (
    <div className="">
      <HighchartsReact highcharts={Highcharts} options={options} ref={chartRef} />
    </div>
  );
};
