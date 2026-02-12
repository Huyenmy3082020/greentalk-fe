import Highcharts from "highcharts/highstock";
import HighchartsReact from "highcharts-react-official";
import { useMemo, useRef } from "react";

import type { PointMeasurementInfo } from "@/types";

import { Card, CardContent } from "@/components/ui/card";

type Props = {
  dataChart?: PointMeasurementInfo;
  pointName: string;
};

export const OPointDetailChart = ({ dataChart, pointName }: Props) => {
  const chartComponentRef = useRef<HighchartsReact.RefObject>(null);

  const parseBackendDate = (dateString: string): number => {
    const [datePart, timePart] = dateString.split(" ");
    const [year, month, day] = datePart.split("-").map(Number);
    const [hour, minute, second] = timePart.split(":").map(Number);
    return Date.UTC(year, month - 1, day, hour, minute, second);
  };

  const chartData = useMemo<Highcharts.PointOptionsObject[]>(() => {
    const dates = dataChart?.arrayDataDate;
    const values = dataChart?.arrayValue;

    if (!dates || dates.length === 0) return [];

    return dates.map((date, index) => {
      const rawValue = values?.[index];
      const isMissing = rawValue === null || rawValue === undefined;

      return {
        x: parseBackendDate(date),
        y: isMissing ? null : rawValue,
        custom: { isMissing },
      };
    });
  }, [dataChart]);

  /* ================= CHECK ALL NULL ================= */
  const isAllMissing = useMemo(() => {
    if (!dataChart?.arrayValue) return true;
    return dataChart.arrayValue.every((v) => v === null || v === undefined);
  }, [dataChart]);

  const options: Highcharts.Options = {
    chart: {
      type: "areaspline",
      backgroundColor: "transparent",
      height: 300,
      marginLeft: 80,
      marginTop: 30,
    },

    title: { text: undefined },
    credits: { enabled: false },
    legend: { enabled: false },

    xAxis: {
      type: "datetime",
      labels: {
        format: "{value:%H:%M}",
        style: {
          color: "hsl(220, 10%, 50%)",
          fontSize: "12px",
        },
      },
      lineColor: "hsl(220, 10%, 20%)",
      lineWidth: 1,
      tickColor: "hsl(220, 10%, 30%)",
      tickLength: 5,
      gridLineWidth: 0,
    },

    yAxis: {
      min: 0,
      max: isAllMissing ? 1 : undefined,
      title: {
        text: "",
        style: {
          color: "hsl(220, 10%, 50%)",
          fontSize: "12px",
          fontWeight: "500",
        },
      },
      labels: {
        formatter: function () {
          const value = this.value as number;
          return value.toLocaleString() + (dataChart?.dataUnit || "");
        },
        style: {
          color: "hsl(220, 10%, 50%)",
          fontSize: "12px",
        },
      },
      gridLineDashStyle: "Dot",
      gridLineColor: "hsl(220, 10%, 85%)",
    },

    tooltip: {
      backgroundColor: "rgba(255, 255, 255, 0.95)",
      borderColor: "hsl(220, 10%, 70%)",
      borderRadius: 8,
      shadow: true,
      useHTML: true,
      formatter: function () {
        const timestamp = this.x as number;
        const point = this as any;

        if (point.custom?.isMissing) {
          return `
            <div style="padding: 4px 8px;">
              <div style="font-weight: 600; margin-bottom: 4px;">${pointName}</div>
              <b>${Highcharts.dateFormat("%Y-%m-%d %H:%M:%S", timestamp)}</b><br/>
              <span style="color: hsl(220, 10%, 50%);">N/A</span>
            </div>
          `;
        }

        return `
          <div style="padding: 4px 8px;">
            <div style="font-weight: 600; margin-bottom: 4px;">${pointName}</div>
            <b>${Highcharts.dateFormat("%Y-%m-%d %H:%M:%S", timestamp)}</b><br/>
            <span style="color: hsl(142, 70%, 45%); font-weight: 600;">
              ${this.y?.toLocaleString()}${dataChart?.dataUnit || ""}
            </span>
          </div>
        `;
      },
    },

    plotOptions: {
      areaspline: {
        fillColor: {
          linearGradient: { x1: 0, y1: 0, x2: 0, y2: 1 },
          stops: [
            [0, "hsla(142, 70%, 50%, 0.5)"],
            [1, "hsla(142, 70%, 50%, 0.05)"],
          ],
        },
        lineColor: "hsl(142, 70%, 45%)",
        lineWidth: 2,
        marker: {
          enabled: true,
          radius: 4,
          fillColor: "hsl(142, 70%, 45%)",
          lineWidth: 2,
          lineColor: "#ffffff",
        },
        states: {
          hover: {
            lineWidth: 3,
          },
        },
        connectNulls: true,
        dataLabels: {
          enabled: true,
          useHTML: true,
          formatter: function () {
            const point = this as any;
            if (point.custom?.isMissing) {
              return `
                <div style="
                  border: 1px solid hsl(0, 70%, 50%);
                  padding: 4px 8px;
                  font-size: 11px;
                  background: #fff;
                  border-radius: 2px;
                  font-weight: 500;
                  color: hsl(0, 0%, 20%);
                ">
                  N/A
                </div>
              `;
            }
            return "";
          },
          y: -25,
          allowOverlap: true,
        },
      },
    },

    series: [
      {
        type: "areaspline",
        data: chartData,
      },
    ],
  };

  return (
    <Card className="rounded-2xl border-0 py-4">
      <CardContent className="px-4">
        <HighchartsReact highcharts={Highcharts} options={options} ref={chartComponentRef} />
      </CardContent>
    </Card>
  );
};
