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

    return new Date(year, month - 1, day, hour, minute, second).getTime();
  };

  const chartData = useMemo<Highcharts.PointOptionsObject[]>(() => {
    const dates = dataChart?.arrayDataDate;
    const values = dataChart?.arrayValue;

    if (!dates || dates.length === 0) {
      const now = Date.now();
      const TEN_MINUTES = 10 * 60 * 1000;
      const step = 60 * 1000;

      const start = now - TEN_MINUTES;

      const fakeData: Highcharts.PointOptionsObject[] = [];

      for (let t = start; t <= now; t += step) {
        fakeData.push({
          x: t,
          y: 0,
          custom: { isMissing: true },
        });
      }

      return fakeData;
    }

    return dates.map((date, index) => {
      const rawValue = values?.[index];
      const isMissing = rawValue === null || rawValue === undefined;

      return {
        x: parseBackendDate(date),
        y: isMissing ? 0 : rawValue,
        custom: { isMissing },
      };
    });
  }, [dataChart]);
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
    time: {
      useUTC: false,
    } as any,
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
      backgroundColor: "#ffffff",
      borderColor: "hsl(220, 10%, 70%)",
      borderRadius: 8,
      shadow: true,
      useHTML: true,
      positioner: function (labelWidth, labelHeight, point) {
        return {
          x: point.plotX + this.chart.plotLeft - labelWidth / 2,
          y: point.plotY + this.chart.plotTop - labelHeight - 80,
        };
      },
      formatter: function () {
        const timestamp = this.x as number;
        const point = this as any;

        if (point.custom?.isMissing) {
          return `
    <div style="padding: 4px 8px;">
      <span>
        ${Highcharts.dateFormat("%Y-%m-%d %H:%M:%S", timestamp)}
      </span>
      <div style="font-weight: 600; margin-bottom: 4px;">
        <span style="color:  hsl(142, 70%, 45%);">${pointName}:</span>
        <span style="color: black;"> 0</span>
      </div>
    </div>
  `;
        }

        return `
          <div style="padding: 4px 8px;">
            <div style="font-weight: 600; margin-bottom: 4px;">${pointName}</div>
            <span style="color: hsl(142, 70%, 45%); font-weight: 600;">
            <p style="color: hsl(142, 70%, 45%);>${Highcharts.dateFormat("%Y-%m-%d %H:%M:%S", timestamp)}</p><br/>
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
                  border: 1px solid hsl(142, 70%, 45%);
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
