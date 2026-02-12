import Highcharts from "highcharts/highstock";
import HighchartsReact from "highcharts-react-official";
import React from "react";

import { Card, CardContent } from "@/components/ui/card";

interface ColumnChartProps {
  arrayValue: number[] | null;
  arrayTime: string[] | null;
  dataDate: string[] | null;
  pointName?: string;
  dataUnit?: string;
}

export const OPointDetailColumnChart: React.FC<ColumnChartProps> = ({
  arrayValue,
  arrayTime,
  dataDate,
  pointName = "使用電力量",
  dataUnit = "kWh",
}) => {
  const graphColor = "var(--chart-2)";
  const lostDataLabel = "N/A";

  /* -------------------- BUILD CHART DATA -------------------- */
  const chartData = React.useMemo(() => {
    if (!arrayTime) return [];

    const valueMap = new Map<string, number>();

    if (dataDate && arrayValue) {
      dataDate.forEach((dateStr, index) => {
        const value = arrayValue[index];
        if (value !== null && value !== undefined) {
          const timePart = dateStr.split(" ")[1];
          const [hour, minute] = timePart.split(":");
          valueMap.set(`${hour}:${minute}`, value);
        }
      });
    }

    let year = new Date().getFullYear();
    let month = new Date().getMonth();
    let day = new Date().getDate();
    let firstHour = 0;

    if (dataDate?.length) {
      const [datePart, timePart] = dataDate[0].split(" ");
      const [y, m, d] = datePart.split("-").map(Number);
      const [h] = timePart.split(":").map(Number);

      year = y;
      month = m - 1;
      day = d;
      firstHour = h;
    }

    return arrayTime.map((timeStr) => {
      const value = valueMap.get(timeStr) ?? null;

      const [hourStr, minuteStr] = timeStr.split(":");
      const hour = parseInt(hourStr, 10);
      const minute = parseInt(minuteStr || "0", 10);

      let adjustedYear = year;
      let adjustedMonth = month;
      let adjustedDay = day;

      if (hour < firstHour && firstHour > 12) {
        const prevDate = new Date(year, month, day - 1);
        adjustedYear = prevDate.getFullYear();
        adjustedMonth = prevDate.getMonth();
        adjustedDay = prevDate.getDate();
      }

      const timestamp = Date.UTC(adjustedYear, adjustedMonth, adjustedDay, hour, minute, 0);

      return [timestamp, value] as [number, number | null];
    });
  }, [arrayTime, arrayValue, dataDate]);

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
