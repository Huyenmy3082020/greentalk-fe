import Highcharts from "highcharts/highstock";
import HighchartsReact from "highcharts-react-official";
import React from "react";

import { getPowerChartOptions } from "./power-chart-options";
import { getDefaultPowerChartOptions } from "./power-chart.helper";

import { ODChartColor, type ODPowerData, type ODProcessedPowerData } from "@/types";

interface Props {
  data?: ODPowerData;
  processedData: ODProcessedPowerData | null;
  ref: React.RefObject<HighchartsReact.RefObject | null>;
  isOneDay: boolean;
}

export const PowerChart = ({ data, processedData, isOneDay, ref }: Props) => {
  const extremes = React.useMemo(() => {
    const totalPoints = processedData?.dataPoints.length ?? 0;
    if (isOneDay && totalPoints > 0) {
      // Show last 24 hours
      const lastTimestamp = processedData?.dataPoints?.[totalPoints - 1]?.timestamp ?? 0;
      const oneDayAgo = lastTimestamp - 24 * 60 * 60 * 1000;
      return {
        min: oneDayAgo,
        max: lastTimestamp,
      };
    }
    if (totalPoints > 0) {
      return {
        min: processedData?.dataPoints?.[0].timestamp,
        max: processedData?.dataPoints?.[totalPoints - 1].timestamp,
      };
    }
    return { min: undefined, max: undefined };
  }, [isOneDay, processedData?.dataPoints]);

  const options: Highcharts.Options = React.useMemo(() => {
    if (!processedData) return getDefaultPowerChartOptions();
    const columnsData = processedData.dataPoints.map((point) => [point.timestamp, point.value]);
    const columnsSeries: Highcharts.SeriesColumnOptions = {
      type: "column",
      name: data?.pointName ?? "",
      color: "var(--color-blue-500)",
      data: columnsData,
      borderWidth: 1,
      borderColor: "var(--color-blue-100)",
    };

    const flagsSeries: Highcharts.SeriesFlagsOptions[] = processedData?.lostTimestamps.map(
      (timestamp) => ({
        type: "flags",
        name: "データ欠落",
        color: ODChartColor.graph1,
        showInLegend: false,
        data: [
          {
            x: timestamp,
            title: "欠",
          },
        ],
        shape: "squarepin",
        enableMouseTracking: false,
      }),
    );

    const series = [columnsSeries, ...flagsSeries];

    return getPowerChartOptions({ data, extremes, series });
  }, [data, processedData, extremes]);

  return (
    <div className="">
      <HighchartsReact highcharts={Highcharts} options={options} ref={ref} />
    </div>
  );
};
