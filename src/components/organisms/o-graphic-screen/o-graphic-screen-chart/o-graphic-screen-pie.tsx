import Highcharts from "highcharts/highstock";
import HighchartsReact from "highcharts-react-official";
import { useEffect, useMemo } from "react";

interface Props {
  series: any[];
  width?: number;
  height?: number;
}

export const OPieChart = ({ series, width, height }: Props) => {
  useEffect(() => {
    Highcharts.setOptions({});
  }, []);

  const mappedSeries = useMemo(() => {
    return (series ?? []).map((s) => ({
      ...s,
      type: "pie",
    }));
  }, [series]);

  const options: Highcharts.Options = useMemo(() => {
    return {
      chart: {
        animation: true,
        width,
        height,
      },

      credits: { enabled: false },

      navigator: { enabled: false },
      rangeSelector: { enabled: false },
      scrollbar: { enabled: false },

      legend: {
        enabled: true,
      },

      tooltip: {
        useHTML: true,
        formatter: function () {
          const point = this as Highcharts.Point;
          const suffix = (this.series.options as any)?.valueSuffix ?? "";

          return `
            <div style="font-size:13px">
              <div style="margin-bottom:4px">
                ${point.name}
              </div>
              <b>
                ${Highcharts.numberFormat(point.y as number, 1)}
                ${suffix}
                (${Highcharts.numberFormat(point.percentage as number, 2)}%)
              </b>
            </div>
          `;
        },
      },

      plotOptions: {
        pie: {
          dataLabels: {
            enabled: false,
            borderWidth: 0,
          },
          slicedOffset: 20,
          borderWidth: 2,

          showInLegend: true,

          borderColor: "transparent",

          allowPointSelect: false,
          cursor: "default",

          point: {
            events: {
              legendItemClick: () => false, // disable click legend
            },
          },
        },
      },

      series: mappedSeries,
    };
  }, [mappedSeries, width, height]);

  return <HighchartsReact highcharts={Highcharts} constructorType="stockChart" options={options} />;
};
