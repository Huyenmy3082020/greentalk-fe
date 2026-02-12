import Highcharts from "highcharts/highstock";
import HighchartsReact from "highcharts-react-official";
import React from "react";

import { Card, CardContent } from "@/components/ui/card";

interface ColumnChartProps {
  arrayValue: number[] | null;
  arrayTime: string[] | null;
  dataDate: string[] | null;
}

const DEFAULT_CONFIG = {
  pointName: "使用電力量",
  dataUnit: "kWh",
  graphColor: "var(--chart-3)",
  lostDataLabel: "N/A",
} as const;

export const OPointDetailColumnChart: React.FC<ColumnChartProps> = ({
  arrayValue,
  arrayTime,
  dataDate,
}) => {
  const { pointName, dataUnit, graphColor, lostDataLabel } = DEFAULT_CONFIG;

  const chartData = React.useMemo(() => {
    if (!arrayTime || !arrayValue) return [];

    let baseDate = new Date();

    if (dataDate && dataDate.length > 0) {
      const firstDate = dataDate[0];
      baseDate = new Date(firstDate.replace(" ", "T"));
    }

    const year = baseDate.getFullYear();
    const month = baseDate.getMonth();
    const day = baseDate.getDate();

    return arrayTime.map((timeStr, index) => {
      const value = arrayValue[index] ?? null;

      const [hourStr, minuteStr] = timeStr.split(":");
      const hour = parseInt(hourStr, 10);
      const minute = parseInt(minuteStr || "0", 10);

      const timestamp = new Date(year, month, day, hour, minute, 0).getTime();

      return [timestamp, value] as [number, number | null];
    });
  }, [arrayTime, arrayValue, dataDate]);

  const options: Highcharts.Options = React.useMemo(() => {
    return {
      chart: {
        type: "column",
        backgroundColor: "transparent",
        height: 340,
        spacing: [10, 10, 10, 10],
      },

      title: { text: undefined },
      credits: { enabled: false },
      legend: { enabled: false },

      xAxis: {
        type: "datetime",
        labels: {
          format: "{value:%H:%M}",
          style: {
            color: "var(--muted-foreground)",
            fontSize: "13px",
            fontWeight: "500",
          },
        },
        lineColor: "var(--border)",
        tickWidth: 0,
      },

      yAxis: {
        min: 0,
        title: { text: undefined },
        labels: {
          format: `{value}${dataUnit}`,
          style: {
            color: "var(--muted-foreground)",
            fontSize: "13px",
          },
        },
        gridLineDashStyle: "Dot",
        gridLineColor: "var(--border)",
      },

      tooltip: {
        backgroundColor: "var(--popover)",
        borderColor: "var(--border)",
        borderRadius: 10,
        shadow: true,
        useHTML: true,
        headerFormat: `
          <div style="padding:8px 8px 4px 8px;font-weight:600;color:var(--foreground)">
            {point.x:%H:%M}
          </div>
        `,
        pointFormat: `
          <div style="padding:0 8px 8px 8px">
            <span style="color:${graphColor};font-weight:600">
              {point.y:,.0f}
            </span> ${dataUnit}
          </div>
        `,
        nullFormat: `
          <div style="padding:0 8px 8px 8px;color:var(--muted-foreground)">
            ${lostDataLabel}
          </div>
        `,
      },

      plotOptions: {
        column: {
          borderRadius: 6,
          pointPadding: 0.12,
          groupPadding: 0.12,
          pointWidth: 20,
          borderWidth: 0,
          states: {
            hover: {
              brightness: 0.08,
            },
          },
        },
      },

      series: [
        {
          type: "column",
          name: pointName,
          data: chartData,
          color: {
            linearGradient: { x1: 0, y1: 0, x2: 0, y2: 1 },
            stops: [
              [0, graphColor],
              [1, `${graphColor}B3`],
            ],
          },
        },
      ],
    };
  }, [chartData, pointName, dataUnit, graphColor, lostDataLabel]);

  return (
    <Card className="w-full">
      <CardContent className="p-6">
        <HighchartsReact highcharts={Highcharts} options={options} />
      </CardContent>
    </Card>
  );
};
