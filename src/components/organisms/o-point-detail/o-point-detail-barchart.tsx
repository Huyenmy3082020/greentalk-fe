import Highcharts from "highcharts/highstock";
import HighchartsReact from "highcharts-react-official";
import React from "react";

import { Card, CardContent } from "@/components/ui/card";

interface ColumnChartProps {
  arrayValue: number[] | null;
  arrayTime: string[] | null;
  pointName?: string;
  dataUnit?: string;
}

export const OPointDetailColumnChart: React.FC<ColumnChartProps> = ({
  arrayValue,
  arrayTime,
  pointName = "使用電力量",
  dataUnit = "kWh",
}) => {
  const graphColor = "var(--chart-2)";
  const lostDataLabel = "N/A";

  const chartData = React.useMemo(() => {
    if (!arrayTime || arrayTime.length === 0) return [];

    return arrayTime.map((timeStr, index) => {
      const cleanTime = timeStr.trim();

      const [datePart, timePart] = cleanTime.split(" ");
      const [year, month, day] = datePart.split("-").map(Number);
      const [hour, minute] = timePart.split(":").map(Number);

      const timestamp = Date.UTC(year, month - 1, day, hour, minute, 0);

      const hasValue = arrayValue && arrayValue[index] !== undefined && arrayValue[index] !== null;

      return {
        x: timestamp,
        y: hasValue ? arrayValue![index] : 0,
        custom: {
          isMissing: !hasValue,
        },
      };
    });
  }, [arrayTime, arrayValue]);

  /* -------------------- CHART OPTIONS -------------------- */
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
        tickInterval: 3600 * 1000,
        labels: {
          useHTML: true,
          formatter: function () {
            const time = Highcharts.dateFormat("%H:%M", this.value as number);

            const point = chartData.find((p) => p.x === this.value);

            if (point?.custom?.isMissing) {
              return `
          <div style="text-align:center">
            <div style="font-size:11px;color:var(--muted-foreground)">
              N/A
            </div>
            <div>${time}</div>
          </div>
        `;
            }

            return time;
          },
          style: {
            fontSize: "12px",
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
            return `${this.value}${dataUnit}`;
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
        useHTML: true,
        backgroundColor: "var(--popover)",
        borderColor: "var(--border)",
        borderRadius: 10,
        shadow: true,
        formatter: function () {
          const time = Highcharts.dateFormat("%H:%M", this.x as number);

          if (this.y === null) {
            return `
              <div style="padding:8px">
                <div style="font-weight:600;margin-bottom:4px">${time}</div>
                <div style="color:var(--muted-foreground)">
                  ${lostDataLabel}
                </div>
              </div>
            `;
          }

          return `
            <div style="padding:8px">
              <div style="font-weight:600;margin-bottom:4px">${time}</div>
              <div style="color:${graphColor};font-weight:600">
                ${Highcharts.numberFormat(this.y as number, 0)} ${dataUnit}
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
          color: graphColor,
        },
      ],
    };
  }, [chartData, pointName, dataUnit]);

  return (
    <Card className="w-full">
      <CardContent className="p-6">
        <HighchartsReact highcharts={Highcharts} options={options} />
      </CardContent>
    </Card>
  );
};
