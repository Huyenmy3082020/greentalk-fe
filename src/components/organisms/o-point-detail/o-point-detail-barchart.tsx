import Highcharts from "highcharts/highstock";
import HighchartsReact from "highcharts-react-official";
import React from "react";

import { Card, CardContent } from "@/components/ui/card";

interface ColumnChartProps {
  arrayValue: number[] | null;
  arrayTime: string[] | null;
  dataDate: string[] | null;
  pointName: string;
  pointUnit: string;
}

const DEFAULT_CONFIG = {
  graphColor: "var(--chart-3)",
  lostDataLabel: "N/A",
} as const;

export const OPointDetailColumnChart: React.FC<ColumnChartProps> = ({
  arrayValue,
  arrayTime,
  dataDate,
  pointName,
  pointUnit,
}) => {
  const { graphColor, lostDataLabel } = DEFAULT_CONFIG;

  // Tạo map từ dataDate sang value
  const dateValueMap = React.useMemo(() => {
    if (!dataDate || !arrayValue) return new Map<string, number>();

    const map = new Map<string, number>();
    dataDate.forEach((date, index) => {
      // Extract time từ dataDate (format: "YYYY-MM-DD HH:mm:ss")
      const timePart = date.split(" ")[1]; // "HH:mm:ss"
      const timeKey = timePart.substring(0, 5); // "HH:mm"
      map.set(timeKey, arrayValue[index]);
    });

    return map;
  }, [dataDate, arrayValue]);

  // Map arrayTime với giá trị tương ứng từ dateValueMap
  const chartData = React.useMemo(() => {
    if (!arrayTime || arrayTime.length === 0) return [];

    return arrayTime.map((timeStr) => {
      return dateValueMap.get(timeStr) ?? null;
    });
  }, [arrayTime, dateValueMap]);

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
        type: "category",
        categories: arrayTime || [],
        labels: {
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
          formatter: function () {
            return `${this.value}${pointUnit}`;
          },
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
        formatter: function () {
          const time = this.x;
          const value = this.y;

          if (value === null || value === undefined) {
            return `
              <div style="padding:8px">
                <div style="font-weight:600;color:var(--foreground);margin-bottom:4px">
                  ${pointName}
                </div>
                <div style="font-weight:600;color:var(--foreground)">
                  ${time}
                </div>
                <div style="color:var(--muted-foreground);margin-top:4px">
                  ${lostDataLabel}
                </div>
              </div>
            `;
          }

          return `
            <div style="padding:8px">
              <div style="font-weight:600;color:var(--foreground);margin-bottom:4px">
                ${pointName}
              </div>
              <div style="font-weight:600;color:var(--foreground)">
                ${time}
              </div>
              <div style="margin-top:4px">
                <span style="color:${graphColor};font-weight:600">
                  ${value.toLocaleString()}
                </span> ${pointUnit}
              </div>
            </div>
          `;
        },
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
  }, [arrayTime, chartData, pointName, pointUnit, graphColor, lostDataLabel]);

  return (
    <Card className="w-full">
      <CardContent className="p-6">
        <HighchartsReact highcharts={Highcharts} options={options} />
      </CardContent>
    </Card>
  );
};
