import Highcharts from "highcharts";
import HighchartsReact from "highcharts-react-official";
import React from "react";

import {
  getDefaultAnticipationOptions,
  getViewGraphAnticipation,
} from "../o-official-demand.helper";

import type { AnticipationData } from "@/types";

interface AnticipationChartProps {
  data: AnticipationData | null;
}

export function AnticipationChart({ data }: AnticipationChartProps) {
  const chartRef = React.useRef<HighchartsReact.RefObject>(null);

  const options = React.useMemo(() => {
    if (!data) {
      return getDefaultAnticipationOptions();
    }

    const chartData = getViewGraphAnticipation(data);
    return {
      credits: { enabled: false },
      chart: {
        type: "column",
        height: 300,
        marginLeft: 0,
        marginRight: 0,
        spacing: [0, 0, 0, 0],
      },
      title: { text: "" },
      legend: { enabled: false },
      xAxis: {
        categories: chartData.categories,
        lineWidth: 0,
        tickWidth: 0,
        labels: {
          style: {
            fontSize: "12px",
            color: "var(--secondary-foreground)",
          },
          rotation: 0,
          autoRotation: false,
          step: 1,
        },
      },
      yAxis: {
        visible: false,
        endOnTick: false,
        maxPadding: 0,
      },
      tooltip: { enabled: false },
      plotOptions: {
        series: {
          enableMouseTracking: false,
        },
        column: {
          pointWidth: 20,
          pointPadding: 0.25, // 10px
          borderWidth: 0,
          stacking: "normal",
        },
      },
      series: chartData.series.map((s) => ({
        type: "column",
        name: s.name,
        color: s.color,
        data: s.data,
        showInLegend: false,
      })),
      responsive: {
        rules: [
          {
            condition: {
              maxWidth: 500,
            },
            chartOptions: {
              chart: {
                height: 300,
              },
              plotOptions: {
                column: {
                  pointPadding: 0,
                  pointWidth: 30,
                },
              },
            },
          },
        ],
      },
    };
  }, [data]);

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
