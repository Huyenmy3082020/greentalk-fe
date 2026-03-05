import Highcharts from "highcharts/highstock";
import HighchartsReact from "highcharts-react-official";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";

import { getAlertGraphValueLabel } from "../o-graphic-helper";

interface Props {
  series: Highcharts.SeriesOptionsType[];
  format: string;
  width?: number;
  height?: number;
  is3060?: boolean;
}

export const OColumnChart = ({ series, format, width, height, is3060 }: Props) => {
  const { t } = useTranslation("graphic");

  const mappedSeries = useMemo(() => {
    return (series ?? []).map((item: any) => {
      if (item.type === "line" || item.type === "column") {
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

  const today = Highcharts.dateFormat("%Y-%m-%d", Date.now());

  const options: Highcharts.Options = useMemo(() => {
    return {
      chart: {
        animation: true,
        width,
        height,
      },

      time: {
        useUTC: false,
        timezone: undefined,
      },

      credits: { enabled: false },
      navigator: { enabled: false },
      rangeSelector: { enabled: false },
      scrollbar: { enabled: false },

      yAxis: {
        offset: 50,
      },

      xAxis: {
        type: "datetime",
        dateTimeLabelFormats: {
          second: format,
          minute: format,
          hour: format,
          day: "%d",
          week: "%d",
          month: "%m",
          year: "%Y",
        },
      },

      tooltip: {
        shared: true,
        useHTML: true,
        formatter: function () {
          const pointX = this.points?.[0]?.x as number;

          let html = `
      <div style="font-size:13px">
        <div style="margin-bottom:6px;">
          ${is3060 ? `<div style="font-weight:600;">${Highcharts.dateFormat("%Y-%m-%d", pointX)}</div>` : ""}
          <span style="margin-left:8px;">
            ${Highcharts.dateFormat(format, pointX)}
          </span>
        </div>
`;
          this.points?.forEach((point) => {
            const suffix = (point.series.options as any)?.valueSuffix ?? "";

            const series = point.series;

            if (series.type === "candlestick") {
              const high = series.dataMax ?? 0;
              const low = series.dataMin ?? 0;

              html += `
                <div>
                  <span style="color:${point.color}; font-weight:600">
                    ${series.name}
                  </span>
                  &nbsp; High:
                  ${Highcharts.numberFormat(high, 0)}${suffix},
                  &nbsp; Low:
                  ${Highcharts.numberFormat(low, 0)}${suffix}
                </div>
              `;
            } else {
              html += `
                <div>
                  <span style="color:${point.color}">
                    ${series.name}
                  </span>:
                  <b>
                    ${Highcharts.numberFormat(point.y ?? 0, 1)}${suffix}
                  </b>
                </div>
              `;
            }
          });

          html += `</div>`;
          return html;
        },
      },
      plotOptions: {
        series: {
          enableMouseTracking: true,

          states: {
            hover: {
              enabled: false,
            },
            inactive: {
              enabled: false,
            },
          },

          events: {
            legendItemClick: function () {
              return false;
            },
          },
        },
      },

      legend: {
        enabled: true,
        itemStyle: {
          cursor: "default",
          textDecoration: "none",
        },
        itemHiddenStyle: {
          textDecoration: "none",
        },
        navigation: { enabled: false },

        itemEvents: {
          click: function () {
            return false;
          },
        },
      },

      series: mappedSeries,
    };
  }, [mappedSeries, format, width, height, today]);

  return <HighchartsReact highcharts={Highcharts} constructorType="stockChart" options={options} />;
};
