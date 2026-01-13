import Highcharts from "highcharts/highstock";
import HighchartsReact from "highcharts-react-official";
import React from "react";
import { useTranslation } from "react-i18next";

import { H6 } from "@/components/atoms/a-typography";
import { Card, CardContent } from "@/components/ui/card";

export const OPointDetailChart = () => {
  const { t } = useTranslation("list");

  const chartComponentRef = React.useRef<HighchartsReact.RefObject>(null);

  // Sample data matching the wave pattern in the image
  const chartData = [
    [Date.UTC(2024, 0, 1, 15, 27, 0), 0],
    [Date.UTC(2024, 0, 1, 15, 28, 0), 40000],
    [Date.UTC(2024, 0, 1, 15, 29, 0), 65000],
    [Date.UTC(2024, 0, 1, 15, 30, 0), 50000],
    [Date.UTC(2024, 0, 1, 15, 31, 0), 25000],
    [Date.UTC(2024, 0, 1, 15, 32, 0), 45000],
    [Date.UTC(2024, 0, 1, 15, 33, 0), 60000],
    [Date.UTC(2024, 0, 1, 15, 34, 0), -10000],
    [Date.UTC(2024, 0, 1, 15, 35, 0), 55000],
    [Date.UTC(2024, 0, 1, 15, 36, 0), 75000],
    [Date.UTC(2024, 0, 1, 15, 37, 0), 100000],
    [Date.UTC(2024, 0, 1, 15, 38, 0), 85000],
    [Date.UTC(2024, 0, 1, 15, 39, 0), 25000],
    [Date.UTC(2024, 0, 1, 15, 40, 0), 95000],
    [Date.UTC(2024, 0, 1, 15, 41, 0), 115000],
    [Date.UTC(2024, 0, 1, 15, 42, 0), 120000],
  ];

  const options: Highcharts.Options = {
    chart: {
      type: "areaspline",
      backgroundColor: "transparent",
      height: 300,
      style: {
        fontFamily: "inherit",
      },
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
          color: "hsl(220, 10%, 50%)",
          fontSize: "12px",
        },
      },
      lineColor: "transparent",
      tickColor: "transparent",
      gridLineWidth: 0,
    },
    yAxis: {
      title: {
        text: undefined,
      },
      labels: {
        format: "{value}V",
        style: {
          color: "hsl(220, 10%, 50%)",
          fontSize: "12px",
        },
      },
      gridLineColor: "hsl(220, 13%, 91%)",
      gridLineDashStyle: "Dot",
      min: -50000,
      max: 150000,
      tickInterval: 50000,
    },
    tooltip: {
      backgroundColor: "hsl(0, 0%, 100%)",
      borderColor: "hsl(142, 70%, 45%)",
      borderRadius: 8,
      shadow: true,
      style: {
        color: "hsl(220, 15%, 20%)",
      },
      valueSuffix: "V",
      xDateFormat: "%H:%M:%S",
    },
    plotOptions: {
      areaspline: {
        fillColor: {
          linearGradient: {
            x1: 0,
            y1: 0,
            x2: 0,
            y2: 1,
          },
          stops: [
            [0, "hsla(142, 70%, 45%, 0.6)"],
            [1, "hsla(142, 70%, 45%, 0.05)"],
          ],
        },
        lineColor: "hsl(142, 70%, 45%)",
        lineWidth: 3,
        marker: {
          enabled: true,
          radius: 5,
          fillColor: "#FFFFFF",
          lineWidth: 2,
          lineColor: "hsl(142, 70%, 45%)",
          symbol: "circle",
        },
        states: {
          hover: {
            lineWidth: 3,
          },
        },
        threshold: null,
      },
    },
    series: [
      {
        type: "areaspline",
        name: "Voltage",
        data: chartData,
      },
    ],
  };
  return (
    <div className="min-w-0 flex flex-col gap-2">
      <H6 className="text-slate-900">{t("detail.recentChanges.title")}</H6>
      <Card className="max-w-full rounded-2xl border-0 py-4 ">
        <CardContent className="px-4">
          <HighchartsReact highcharts={Highcharts} options={options} ref={chartComponentRef} />
        </CardContent>
      </Card>
    </div>
  );
};
