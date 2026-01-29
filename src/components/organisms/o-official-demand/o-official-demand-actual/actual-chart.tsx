import Highcharts from "highcharts";
import HighchartsReact from "highcharts-react-official";
import React from "react";

import {
  getActualChartSeries,
  getDefaultActualOptions,
  getDefaultLegendVisibility,
} from "../o-official-demand.helper";

import type { ActualData, LegendVisibility } from "@/types";

interface Props {
  data: ActualData | null;
}
export const ActualChart = ({ data }: Props) => {
  const [legendVisibility, setLegendVisibility] = React.useState<LegendVisibility>(
    getDefaultLegendVisibility(),
  );

  // Chart ref để access Highcharts instance
  const chartRef = React.useRef<HighchartsReact.RefObject>(null);
  const chartLabels = React.useMemo(
    () => ({
      today: "今日",
      target: "目標値",
    }),
    [],
  );

  React.useEffect(() => {
    if (data) {
      // Reset về default khi có data mới
      setLegendVisibility(getDefaultLegendVisibility());
    }
  }, [data]);

  const handleLegendItemClick = React.useCallback((seriesIndex: number): boolean => {
    setLegendVisibility((prev) => {
      const newVisibility = { ...prev };
      newVisibility[seriesIndex] = !prev[seriesIndex];
      return newVisibility;
    });
    return false;
  }, []);

  const chartOptions: Highcharts.Options = React.useMemo(() => {
    if (!data) {
      return getDefaultActualOptions();
    }
    const chartSeries = getActualChartSeries(data, legendVisibility, chartLabels);
    const highchartsSeries: Highcharts.SeriesOptionsType[] = chartSeries.map((s) => ({
      type: s.type,
      name: s.name,
      color: s.color,
      data: s.data,
      visible: s.visible,
      custom: { originalIndex: s.index },
      marker: { ...s.marker },
    }));

    return {
      chart: {
        height: 384,
        marginTop: 64,
        marginRight: 0,
        marginLeft: 74,
        animation: false,
      },
      credits: {
        enabled: false,
      },
      title: {
        text: "",
      },
      legend: {
        enabled: true,
        borderRadius: 0,
        borderWidth: 0,
        floating: true,
        layout: "horizontal",
        align: "right",
        verticalAlign: "top",
        x: 0,
        y: 0,
        shadow: false,
        itemStyle: {
          fontSize: "12px",
          color: "var(--secondary-foreground)",
        },
      },
      xAxis: {
        categories: data.arrayActualHH,
        crosshair: true,
        lineColor: "var(--color-gray-200)",
        gridLineWidth: 0,
        labels: {
          style: {
            fontSize: "12px",
            color: "var(--secondary-foreground)",
          },
          step: 2,
        },
      },
      yAxis: {
        min: 0,
        lineColor: "#000000",
        lineWidth: 0,
        title: {
          text: data?.unitActual ?? "",
          style: {
            fontSize: "11px",
          },
          align: "high",
          x: 30,
          y: -20,
          rotation: 0,
        },
        labels: {
          formatter: function () {
            return this.value + "";
          },
          style: {
            fontSize: "12px",
            color: "var(--secondary-foreground)",
          },
        },
      },
      tooltip: {
        borderRadius: 0,
        crosshairs: true,
        shared: true,
        backgroundColor: "#FFFFFF",
        borderColor: "#000000",
        borderWidth: 1,
        style: {
          fontSize: "11px",
        },
        formatter: function () {
          let tooltip = `<b>${this.x}</b>時<br/>`;
          this.points?.forEach((point) => {
            tooltip += `
              <span style="color:${point.color}">●</span>
              ${point.series.name}:
              <b>${point.y}${data.unitActual}</b><br/>
            `;
          });

          return tooltip;
        },
      },
      plotOptions: {
        column: {
          stacking: undefined,
          pointWidth: 30,
          pointPadding: 0.15, // 10px
          borderWidth: 0,
        },
        series: {
          animation: false,
          events: {
            legendItemClick: function () {
              const seriesIndex = (this.options as any).custom?.originalIndex ?? this.index;
              return handleLegendItemClick(seriesIndex);
            },
          },
        },
      },
      series: highchartsSeries,
      responsive: {
        rules: [
          {
            condition: {
              maxWidth: 600,
            },
            chartOptions: {
              chart: {
                height: 384,
              },
              legend: {
                align: "center",
                verticalAlign: "bottom",
                layout: "horizontal",
                floating: false,
              },
              xAxis: {
                labels: {
                  step: 2,
                  rotation: -45,
                },
              },
            },
          },
        ],
      },
    };
  }, [data, legendVisibility, chartLabels, handleLegendItemClick]);

  React.useEffect(() => {
    if (chartRef?.current?.chart) {
      chartRef.current.chart.reflow();
    }
  }, []);
  return (
    <div className="actual-chart-wrapper">
      <HighchartsReact highcharts={Highcharts} options={chartOptions} ref={chartRef} />
    </div>
  );
};
