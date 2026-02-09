import Highcharts from "highcharts/highstock";
import HighchartsReact from "highcharts-react-official";
import React from "react";

import type { PointPulseDataHourly } from "@/types";

import { Card, CardContent } from "@/components/ui/card";

interface ColumnChartProps {
  data: PointPulseDataHourly[];
}

const DEFAULT_CONFIG = {
  pointName: "使用電力量",
  dataUnit: "kWh",
  graphColor: "var(--chart-3)",
  timingHourly: 30,
  lostDataLabel: "N/A",
} as const;

function parseDateTime(isoDateStr: string): number {
  const date = new Date(isoDateStr);

  if (isoDateStr.length === 10) {
    return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0);
  }

  return Date.UTC(
    date.getUTCFullYear(),
    date.getUTCMonth(),
    date.getUTCDate(),
    date.getUTCHours(),
    0,
    0,
  );
}

export const OPointDetailColumnChart: React.FC<ColumnChartProps> = ({ data }) => {
  console.log("data", data);

  const chartRef = React.useRef<HighchartsReact.RefObject>(null);
  const { pointName, dataUnit, graphColor, lostDataLabel, timingHourly } = DEFAULT_CONFIG;

  const chartData = React.useMemo(() => {
    if (!data || data.length === 0) {
      const now = new Date();
      const currentMinute = now.getUTCMinutes();
      const targetHour =
        currentMinute < timingHourly ? now.getUTCHours() - 2 : now.getUTCHours() - 1;
      const newest = Date.UTC(
        now.getUTCFullYear(),
        now.getUTCMonth(),
        now.getUTCDate(),
        targetHour,
        0,
        0,
      );

      const result: Array<[number, number | null]> = [];
      for (let i = 23; i >= 0; i--) {
        const ts = newest - i * 3600000;
        result.push([ts, null]);
      }
      return result;
    }

    const map = new Map<number, number | null>();

    data.forEach((item) => {
      map.set(parseDateTime(item.dataDate), item.pulseValueHour ?? null);
    });

    const now = new Date();
    const currentMinute = now.getUTCMinutes();
    const targetHour = currentMinute < timingHourly ? now.getUTCHours() - 2 : now.getUTCHours() - 1;

    const newest = Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      now.getUTCDate(),
      targetHour,
      0,
      0,
    );

    const result: Array<[number, number | null]> = [];

    for (let i = 23; i >= 0; i--) {
      const ts = newest - i * 3600000;
      result.push([ts, map.has(ts) ? map.get(ts)! : null]);
    }

    return result;
  }, [data, timingHourly]);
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
      title: { text: undefined },
      credits: { enabled: false },
      legend: { enabled: false },

      xAxis: {
        type: "datetime",
        tickInterval: 3600000,
        labels: {
          format: "{value:%H}",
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
        title: { text: undefined },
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
            return `
              <div style="padding: 4px 8px;">
                <b>${Highcharts.dateFormat("%Y-%m-%d %H:00", this.x as number)}</b><br/>
                <span style="color: var(--muted-foreground);">${lostDataLabel}</span>
              </div>
            `;
          }
          return `
            <div style="padding: 4px 8px;">
              <b>${Highcharts.dateFormat("%Y-%m-%d %H:00", this.x as number)}</b><br/>
              <span style="color: ${graphColor}; font-weight: 600;">${this.y.toLocaleString()} ${dataUnit}</span>
            </div>
          `;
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
    <Card className="rounded-2xl border-0 shadow-sm py-5">
      <CardContent>
        <HighchartsReact highcharts={Highcharts} options={options} ref={chartRef} />
      </CardContent>
    </Card>
  );
};
