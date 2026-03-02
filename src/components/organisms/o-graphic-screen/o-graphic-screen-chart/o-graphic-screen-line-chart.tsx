import Highcharts from "highcharts/highstock";
import HighchartsReact from "highcharts-react-official";
import { useEffect, useMemo } from "react";

interface OLineChartProps {
  series: any;
  format: string;
  width?: number;
  height?: number;
}

export const OLineChart = ({ series, format, width, height }: OLineChartProps) => {
  useEffect(() => {
    Highcharts.setOptions({});
  }, []);

  const options: Highcharts.Options = useMemo(() => {
    return {
      chart: {
        animation: true,
        width: width,
        height: height,
      },

      credits: {
        enabled: false,
      },

      navigator: {
        enabled: false,
      },

      rangeSelector: {
        enabled: false,
      },

      scrollbar: {
        enabled: false,
      },

      yAxis: {
        offset: 50,
      },

      tooltip: {
        enabled: true,
        xDateFormat: format,
      },

      xAxis: {
        type: "datetime",
        dateTimeLabelFormats: {
          second: "%H:%M:%S",
          minute: "%H:%M",
          hour: "%H:%M",
          day: "%d",
          week: "%d",
          month: "%m",
          year: "%Y",
        },
      },

      plotOptions: {
        column: {
          stacking: "normal",
        },
        pie: {
          dataLabels: {
            enabled: false,
          },
          showInLegend: true,
          tooltip: {
            pointFormat: "<b>{point.y}({point.percentage:.2f}%)</b><br/>",
          },
          point: {
            events: {
              legendItemClick: () => false,
            },
          },
        },

        series: {
          animation: false,
          events: {
            legendItemClick: () => false,
          },
        },
      },

      legend: {
        enabled: true,
      },

      series: series ?? [],
    };
  }, [series, format]);

  return <HighchartsReact highcharts={Highcharts} constructorType="stockChart" options={options} />;
};
