import Highcharts from "highcharts";
import HighchartsReact from "highcharts-react-official";

import type { DemandGraphDuration } from "./o-demand-graph.types";

interface ODemandGraphChartProps {
  duration: DemandGraphDuration;
}

export const ODemandGraphChart = ({ duration }: ODemandGraphChartProps) => {
  // Mock data
  console.log(duration);

  const options: Highcharts.Options = {
    chart: {
      type: "column",
      height: 420,
      backgroundColor: "transparent",
      style: {
        fontFamily: "Noto Sans JP, sans-serif",
      },
    },
    title: {
      text: undefined,
    },
    credits: {
      enabled: false,
    },
    xAxis: {
      categories: ["18:00", "18:05", "18:10", "18:15", "18:20", "18:25", "18:30"],
      crosshair: true,
      gridLineWidth: 0,
      lineColor: "#e5e7eb",
      tickColor: "#e5e7eb",
      labels: {
        style: {
          fontSize: "12px",
          color: "#6b7280",
        },
      },
    },
    yAxis: {
      title: {
        text: undefined,
      },
      labels: {
        formatter: function () {
          const val = Number(this.value);
          return val >= 1000 ? `${val / 1000}k` : String(val);
        },
        style: {
          fontSize: "12px",
          color: "#6b7280",
        },
      },
      gridLineColor: "#f3f4f6",
      max: 350000,
      min: 0,
      tickInterval: 50000,
    },
    tooltip: {
      shared: true,
    },
    legend: {
      align: "center",
      verticalAlign: "top",
      layout: "horizontal",
      itemStyle: {
        fontSize: "12px",
        color: "#374151",
        fontWeight: "normal",
      },
      symbolRadius: 6,
      symbolWidth: 14,
      symbolHeight: 14,
      itemDistance: 20,
    },
    plotOptions: {
      column: {
        stacking: "normal",
        borderWidth: 0,
        pointPadding: 0.05,
        groupPadding: 0.1,
        maxPointWidth: 30,
      },
      spline: {
        marker: {
          enabled: true,
          radius: 5,
        },
        lineWidth: 2,
      },
      line: {
        marker: {
          enabled: true,
          radius: 4,
        },
        lineWidth: 2,
      },
    },
    series: [
      // Stacked Columns - Order: テスト用1 (bottom), テスト用2 (middle), テスト用3 (top)
      {
        name: "テスト用1",
        type: "column",
        data: [170000, 140000, 150000, 140000, 150000, 140000, 150000],
        color: "#3b82f6", // Blue
        stack: "actual",
        legendIndex: 0,
      },
      {
        name: "テスト用2",
        type: "column",
        data: [50000, 40000, 60000, 50000, 70000, 60000, 50000],
        color: "#1d4ed8", // Dark Blue
        stack: "actual",
        legendIndex: 1,
      },
      {
        name: "テスト用3",
        type: "column",
        data: [30000, 50000, 40000, 50000, 30000, 50000, 40000],
        color: "#22c55e", // Green
        stack: "actual",
        legendIndex: 2,
      },
      // Predicted Columns
      {
        name: "予想デマンド",
        type: "column",
        data: [null, null, null, null, null, 180000, 200000],
        color: "#bae6fd",
        stack: "prediction",
        legendIndex: 3,
      },
      // Lines
      {
        name: "目標デマンド",
        type: "spline",
        data: [340000, 335000, 330000, 335000, 340000, 335000, 340000],
        color: "#38bdf8", // Light Blue
        marker: { symbol: "diamond", radius: 5 },
        legendIndex: 4,
      },
      {
        name: "瞬時値",
        type: "spline",
        data: [280000, 270000, 280000, 275000, 280000, 270000, 280000],
        color: "#2563eb", // Blue
        marker: { symbol: "square", radius: 5 },
        legendIndex: 5,
      },
      {
        name: "警報レベル1",
        type: "line",
        data: [230000, 230000, 230000, 230000, 230000, 230000, 230000],
        color: "#facc15", // Yellow
        marker: { symbol: "diamond", radius: 4 },
        dashStyle: "Solid",
        legendIndex: 6,
      },
      {
        name: "警報レベル2",
        type: "line",
        data: [250000, 250000, 245000, 250000, 250000, 245000, 250000],
        color: "#f97316", // Orange
        marker: { symbol: "triangle-down", radius: 4 },
        legendIndex: 7,
      },
      {
        name: "警報レベル3",
        type: "line",
        data: [270000, 270000, 265000, 270000, 270000, 265000, 270000],
        color: "#ea580c", // Dark Orange
        marker: { symbol: "square", radius: 4 },
        legendIndex: 8,
      },
      {
        name: "警報レベル4",
        type: "line",
        data: [290000, 290000, 285000, 290000, 290000, 285000, 290000],
        color: "#ef4444", // Red
        marker: { symbol: "triangle", radius: 4 },
        legendIndex: 9,
      },
    ],
  };

  return (
    <div className="w-full">
      <HighchartsReact highcharts={Highcharts} options={options} />
    </div>
  );
};
