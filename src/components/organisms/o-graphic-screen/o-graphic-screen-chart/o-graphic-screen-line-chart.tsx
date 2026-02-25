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
    return {
      chart: {
        type: format as any,
        height: 300,
        backgroundColor: "transparent",
      },

      title: { text: undefined },

      credits: { enabled: false },

      xAxis: {
        type: "datetime",
      },

      yAxis: {
        title: { text: "" },
      },

      series: series.map((item) => ({
        type: item.type,
        name: item.name,
        data: item.data,
        color: item.color,
      })),
    };
  }, [series, format]);

  return (
    <Card className="rounded-2xl border-0 py-4">
      <CardContent>
        <HighchartsReact highcharts={Highcharts} options={options} ref={chartRef} />
      </CardContent>
    </Card>
  );
};
