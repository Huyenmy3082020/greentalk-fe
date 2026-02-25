import Highcharts from "highcharts/highstock";
import HighchartsReact from "highcharts-react-official";
import { useRef, useMemo } from "react";

import type { GraphicCreateSeries } from "@/types";

import { Card, CardContent } from "@/components/ui/card";

interface OLineChartProps {
  series: GraphicCreateSeries[];
  format: string;
}

export const OLineChart = ({ series, format }: OLineChartProps) => {
  const chartRef = useRef<HighchartsReact.RefObject>(null);

  const options: Highcharts.Options = useMemo(() => {
    const isPie = format === "pie";

    return {
      chart: {
        type: isPie ? "pie" : "line",
        height: 300,
        backgroundColor: "transparent",
      },

      title: { text: undefined },

      credits: { enabled: false },

      xAxis: isPie
        ? undefined
        : {
            type: "datetime",
          },

      yAxis: isPie
        ? undefined
        : {
            title: { text: "" },
          },

      tooltip: {
        pointFormat: "{point.y:,.3f} kWh ({point.percentage:.2f}%)",
      },

      plotOptions: {
        pie: {
          size: "80%",
          showInLegend: true,

          borderWidth: 1,
          borderColor: "#ffffff",

          dataLabels: {
            enabled: false,
          },

          states: {
            hover: {
              enabled: true,

              halo: {
                size: 0,
              },

              brightness: 0.05,
            },

            inactive: {
              opacity: 0.6,
            },
          },
        },
      },

      legend: {
        enabled: true,
        align: "center",
        verticalAlign: "bottom",
      },

      series: series as any,
    };
  }, [series, format]);
  return (
    <Card className="rounded-2xl border-0 py-2">
      <CardContent className="p-0">
        <HighchartsReact highcharts={Highcharts} options={options} ref={chartRef} />
      </CardContent>
    </Card>
  );
};
