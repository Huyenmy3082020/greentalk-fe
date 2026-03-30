"use client";

import Highcharts from "highcharts";
import HighchartsReact from "highcharts-react-official";

import type { GraphicObject } from "@/types";

interface Props {
  dataGraphicObjects: GraphicObject[];
}

export const OGraphicEditChart = ({ dataGraphicObjects }: Props) => {
  const item = dataGraphicObjects?.[0];

  if (!item) return null;

  const options: Highcharts.Options = {
    chart: {
      type: "line",
      backgroundColor: "#fff",
      margin: [10, 10, 25, 35],
    },
    title: { text: undefined },
    credits: { enabled: false },
    legend: { enabled: false },
    xAxis: {
      categories: ["18:44", "18:45", "18:46", "18:47"],
      tickLength: 0,
    },
    yAxis: {
      title: { text: undefined },
      gridLineWidth: 1,
    },
    series: [
      {
        type: "line",
        data: [2.5, 3.2, 1.8, 6],
        marker: { enabled: false },
      },
    ],
  };

  return (
    <div
      style={{
        width: item.width,
        height: item.height,
      }}
    >
      <HighchartsReact
        highcharts={Highcharts}
        options={options}
        containerProps={{
          style: {
            width: item.width,
            height: item.height,
          },
        }}
      />
    </div>
  );
};
