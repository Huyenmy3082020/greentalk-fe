import Highcharts from "highcharts/highstock";
import HighchartsReact from "highcharts-react-official";
import React from "react";

import { Card, CardContent } from "@/components/ui/card";

interface ColumnChartProps {
  arrayValue: number[] | null;
  arrayTime: string[] | null;
}

const DEFAULT_CONFIG = {
  pointName: "使用電力量",
  dataUnit: "kWh",
  graphColor: "var(--chart-3)",
  lostDataLabel: "N/A",
} as const;

export const OPointDetailColumnChart: React.FC<ColumnChartProps> = ({ arrayValue, arrayTime }) => {
  const chartRef = React.useRef<HighchartsReact.RefObject>(null);
  const { pointName, dataUnit, graphColor, lostDataLabel } = DEFAULT_CONFIG;

  const chartData = React.useMemo(() => {
    if (!arrayTime || !arrayValue || arrayTime.length === 0) {
      return [];
    }

    const result: Array<[number, number | null]> = [];
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    for (let i = 0; i < arrayTime.length; i++) {
      const timeStr = arrayTime[i];
      const value = arrayValue[i];

      const [hourStr, minuteStr] = timeStr.split(":");
      const hour = parseInt(hourStr, 10);
      const minute = parseInt(minuteStr || "0", 10);

      let baseDate = today;
      if (hour > now.getHours()) {
        baseDate = yesterday;
      }

      const timestamp = new Date(
        baseDate.getFullYear(),
        baseDate.getMonth(),
        baseDate.getDate(),
        hour,
        minute,
        0,
      ).getTime();

      result.push([timestamp, value ?? null]);
    }

    return result;
  }, [arrayTime, arrayValue]);

  const options: Highcharts.Options = React.useMemo(() => {
    return {
      chart: {
        type: "column",
        backgroundColor: "transparent",
        height: 340,
        marginLeft: 60,
        marginRight: 20,
        spacing: [10, 10, 10, 10],
      },
      title: {
        text: undefined,
      },
      credits: {
        enabled: false,
      },
      legend: {
        enabled: false,
      },
      xAxis: {
        type: "datetime",
        labels: {
          format: "{value:%H:%M}",
          style: {
            color: "var(--muted-foreground)",
            fontSize: "13px",
            fontWeight: "500",
          },
          rotation: 0,
        },
        lineColor: "var(--border)",
        lineWidth: 1,
        tickWidth: 0,
      },
      yAxis: {
        min: 0,
        title: {
          text: undefined,
        },
        labels: {
          formatter: function () {
            return `${this.value}${dataUnit}`;
          },
          style: {
            color: "var(--muted-foreground)",
            fontSize: "13px",
          },
        },
        gridLineDashStyle: "Dot",
        gridLineColor: "var(--border)",
        endOnTick: false,
        maxPadding: 0.05,
      },
      tooltip: {
        backgroundColor: "var(--popover)",
        borderColor: "var(--border)",
        borderRadius: 8,
        shadow: true,
        useHTML: true,
        formatter: function () {
          if (this.y === null || this.y === undefined) {
            return `<div style="padding:8px;color:var(--foreground)">
              <div style="font-weight:600;margin-bottom:4px">${Highcharts.dateFormat("%Y-%m-%d %H:%M", this.x as number)}</div>
              <div style="color:var(--muted-foreground)">${lostDataLabel}</div>
            </div>`;
          }
          return `<div style="padding:8px;color:var(--foreground)">
            <div style="font-weight:600;margin-bottom:4px">${Highcharts.dateFormat("%Y-%m-%d %H:%M", this.x as number)}</div>
            <div><span style="color:${graphColor};font-weight:600">${this.y.toLocaleString()}</span> ${dataUnit}</div>
          </div>`;
        },
      },
      plotOptions: {
        series: {
          enableMouseTracking: true,
        },
        column: {
          borderRadius: 4,
          pointPadding: 0.15,
          groupPadding: 0.15,
          pointWidth: 20,
          borderWidth: 0,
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
              [1, `${graphColor}CC`],
            ],
          },
        },
      ],
      responsive: {
        rules: [
          {
            condition: {
              maxWidth: 500,
            },
            chartOptions: {
              chart: {
                height: 280,
                marginLeft: 50,
              },
              xAxis: {
                labels: {
                  style: {
                    fontSize: "11px",
                  },
                },
              },
              yAxis: {
                labels: {
                  style: {
                    fontSize: "11px",
                  },
                },
              },
              plotOptions: {
                column: {
                  pointPadding: 0.2,
                  pointWidth: 15,
                },
              },
            },
          },
        ],
      },
    };
  }, [chartData, pointName, dataUnit, graphColor, lostDataLabel]);

  return (
    <Card className="w-full">
      <CardContent className="p-6">
        <HighchartsReact highcharts={Highcharts} options={options} ref={chartRef} />
      </CardContent>
    </Card>
  );
};
