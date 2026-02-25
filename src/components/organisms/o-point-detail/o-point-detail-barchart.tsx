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
  graphColor: "hsl(142, 70%, 45%)",
  graphColorLight: "hsla(142, 70%, 45%, 0.6)", // ✅ thêm màu nhạt đúng chuẩn HSL
  graphColorHover: "hsl(142, 70%, 40%)", // ✅ hover giống areaspline
  lostDataLabel: "N/A",
} as const;

export const OPointDetailColumnChart: React.FC<ColumnChartProps> = ({
  arrayValue,
  arrayTime,
  dataDate,
  pointName,
  pointUnit,
}) => {
  const { graphColor, graphColorLight, graphColorHover, lostDataLabel } = DEFAULT_CONFIG;

  // Map "HH:mm" -> { value, fullDatetime }
  const timeValueMap = React.useMemo(() => {
    if (!dataDate || !arrayValue) return new Map<string, { value: number; fullDatetime: string }>();

    const map = new Map<string, { value: number; fullDatetime: string }>();

    dataDate.forEach((date, index) => {
      if (!date) return;
      const rawValue = arrayValue[index];
      if (rawValue === null || rawValue === undefined) return;

      const cleanDate = date.trim();
      const timePart = cleanDate.split(" ")[1]?.substring(0, 5);
      if (!timePart) return;

      map.set(timePart, {
        value: rawValue,
        fullDatetime: cleanDate,
      });
    });

    return map;
  }, [dataDate, arrayValue]);

  // Build categories
  const xAxisCategories = React.useMemo(() => {
    if (!arrayTime || arrayTime.length === 0) return [];

    return arrayTime.map((timeStr) => {
      const cleanTime = timeStr.trim();
      const hasDate = cleanTime.includes(" ");
      const timeOnly = hasDate ? cleanTime.split(" ")[1]?.substring(0, 5) || cleanTime : cleanTime;

      if (timeOnly === "00:00" && hasDate) {
        const datePart = cleanTime.split(" ")[0];
        return `${timeOnly}<br/>${datePart}`;
      }

      return timeOnly;
    });
  }, [arrayTime]);

  // Build data cho chart
  const chartData = React.useMemo(() => {
    if (!arrayTime || arrayTime.length === 0) return [];

    return arrayTime.map((timeStr) => {
      const cleanTime = timeStr.trim();

      const timeKey = cleanTime.includes(" ")
        ? cleanTime.split(" ")[1]?.substring(0, 5)
        : cleanTime;

      const matched = timeValueMap.get(timeKey || cleanTime);
      const isMissing = !matched;

      return {
        y: isMissing ? 0 : matched.value,
        dataLabels: isMissing
          ? { enabled: true, y: arrayValue && arrayValue.length > 0 ? -5 : 140 }
          : { enabled: false },
        custom: {
          fullDatetime: matched?.fullDatetime || cleanTime,
          isMissing,
          rawValue: matched?.value,
        },
      };
    });
  }, [arrayTime, timeValueMap, arrayValue]);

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
        categories: xAxisCategories,
        tickInterval: 2,
        labels: {
          style: {
            color: "var(--muted-foreground)",
            fontSize: "13px",
            fontWeight: "500",
          },
          rotation: 0,
        },
        lineColor: "var(--border)",
        tickWidth: 0,
      },

      yAxis: {
        min: 0,
        title: {
          text: pointUnit,
          style: {
            color: "var(--muted-foreground)",
            fontSize: "13px",
          },
        },
        labels: {
          formatter: function () {
            const val = Number(this.value);
            return `${val % 1 === 0 ? val.toFixed(0) : val} ${pointUnit}`;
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
        formatter: function (this: Highcharts.Point) {
          const custom = this.options.custom as
            | {
                fullDatetime: string;
                isMissing: boolean;
                rawValue?: number;
              }
            | undefined;

          const fullDatetime = custom?.fullDatetime || "";
          const isMissing = custom?.isMissing ?? false;

          if (isMissing) {
            return `
              <div style="padding:8px">
                <div style="font-weight:600;color:var(--foreground);margin-bottom:4px">
                  ${pointName}
                </div>
                <div style="font-weight:600;color:var(--foreground)">
                  ${fullDatetime}
                </div>
                <div style="color:var(--muted-foreground);margin-top:4px">
                  ${lostDataLabel}
                </div>
              </div>
            `;
          }

          const displayValue = custom?.rawValue ?? this.y;

          return `
            <div style="padding:8px">
              <div style="font-weight:600;color:var(--foreground);margin-bottom:4px">
                ${pointName}
              </div>
              <div style="font-weight:600;color:var(--foreground)">
                ${fullDatetime}
              </div>
              <div style="margin-top:4px">
                <span style="color:${graphColor};font-weight:600">
                  ${displayValue}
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
              brightness: 0,
            },
          },

          dataLabels: {
            enabled: true,
            allowOverlap: true,
            crop: false,
            overflow: "allow",
            style: {
              color: "var(--muted-foreground)",
              fontSize: "11px",
              fontWeight: "600",
              textOutline: "none",
            },
            formatter: function () {
              const custom = (this as unknown as Highcharts.Point).options?.custom as {
                isMissing?: boolean;
              };

              if (custom?.isMissing) {
                return "N/A";
              }

              return null;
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
              [0, "hsl(142, 70%, 45%)"],
              [1, "hsla(142, 70%, 45%, 0.6)"],
            ],
          },

          states: {
            hover: {
              color: {
                linearGradient: { x1: 0, y1: 0, x2: 0, y2: 1 },
                stops: [
                  [0, "hsl(142, 70%, 45%)"],
                  [1, "hsla(142, 70%, 45%, 0.6)"],
                ],
              },
            },
          },
        },
      ],
    };
  }, [
    xAxisCategories,
    chartData,
    pointName,
    pointUnit,
    graphColor,
    graphColorLight,
    graphColorHover,
    lostDataLabel,
  ]);

  return (
    <Card className="w-full">
      <CardContent className="p-6">
        <HighchartsReact highcharts={Highcharts} options={options} />
      </CardContent>
    </Card>
  );
};
