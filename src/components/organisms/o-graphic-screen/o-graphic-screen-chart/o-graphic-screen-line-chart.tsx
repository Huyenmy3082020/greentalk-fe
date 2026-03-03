import Highcharts from "highcharts/highstock";
import HighchartsReact from "highcharts-react-official";
import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";

import { getAlertGraphValueLabel } from "../o-graphic-helper";

interface OLineChartProps {
  series: any[];
  format: string;
  width?: number;
  height?: number;
}

export const OLineChart = ({ series, format, width, height }: OLineChartProps) => {
  const { t } = useTranslation("graphic");

  useEffect(() => {
    Highcharts.setOptions({});
  }, []);
  const mappedSeries = useMemo(() => {
    return (series ?? []).map((item) => {
      if (item.type === "line" && item.name) {
        const valueType = Number(item.name);
        if (!isNaN(valueType)) {
          return {
            ...item,
            name: getAlertGraphValueLabel(valueType, t),
          };
        }
      }

      return item;
    });
  }, [series, t]);

  const options: Highcharts.Options = useMemo(() => {
    return {
      chart: {
        animation: true,
        width,
        height,
      },
      time: {
        timezone: undefined,
      },
      credits: { enabled: false },
      navigator: { enabled: false },
      rangeSelector: { enabled: false },
      scrollbar: { enabled: false },

      yAxis: { offset: 50 },
      tooltip: {
        shared: true,
        xDateFormat: format,
        formatter: function () {
          let s = `<b>${Highcharts.dateFormat(format, this.x as number)}</b>`;
          this.points?.forEach((point) => {
            const suffix = (point.series.options as any).valueSuffix ?? "";
            s += `
        <br/>
        <span style="color:${point.color}">
          ${point.series.name}
        </span>:
        <span style="color:#000">
          <b>${point.y}${suffix}</b>
        </span>
      `;
          });

          return s;
        },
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
      series: mappedSeries,
    };
  }, [mappedSeries, format, width, height]);

  return <HighchartsReact highcharts={Highcharts} constructorType="stockChart" options={options} />;
};
