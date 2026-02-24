import type Highcharts from "highcharts";

interface Props {
  categories: string[];
  series: Highcharts.SeriesOptionsType[];
}
export const getAnticipationChartOptions = ({ categories, series }: Props): Highcharts.Options => {
  return {
    credits: { enabled: false },
    chart: {
      type: "column",
      height: 300,
      marginLeft: 0,
      marginRight: 0,
      spacing: [0, 0, 0, 0],
      style: {
        fontFamily: '"Noto Sans JP", sans-serif',
        fontSize: "12px",
      },
    },
    title: { text: "" },
    legend: { enabled: false },
    xAxis: {
      categories,
      lineWidth: 0,
      tickWidth: 0,
      labels: {
        style: {
          fontSize: "12px",
          color: "var(--secondary-foreground)",
        },
        rotation: 0,
        step: 1,
      },
    },
    yAxis: {
      visible: false,
      endOnTick: false,
      maxPadding: 0,
    },
    tooltip: { enabled: false },
    plotOptions: {
      series: {
        enableMouseTracking: false,
      },
      column: {
        pointWidth: 20,
        pointPadding: 0.25, // 10px
        borderWidth: 0,
        stacking: "normal",
      },
    },
    series: series.map((s) => ({
      ...s,
      showInLegend: false,
    })),
    responsive: {
      rules: [
        {
          condition: {
            maxWidth: 500,
          },
          chartOptions: {
            chart: {
              height: 300,
            },
            plotOptions: {
              column: {
                pointPadding: 0,
                pointWidth: 30,
              },
            },
          },
        },
      ],
    },
  };
};
