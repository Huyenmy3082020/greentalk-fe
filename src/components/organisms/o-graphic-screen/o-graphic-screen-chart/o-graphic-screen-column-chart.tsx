import Highcharts from "highcharts/highstock";
import HighchartsReact from "highcharts-react-official";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";

import { getAlertGraphValueLabel } from "../o-graphic-helper";

import { formatDateTime } from "@/lib/helpers";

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
      const newItem = { ...item };

      if ((item.type === "line" || item.type === "column") && typeof item.name === "string") {
        const match = item.name.match(/\{([^}]+)\}/);

        if (match) {
          const valueType = Number(match[1]);
          if (!isNaN(valueType)) {
            const translated = getAlertGraphValueLabel(valueType, t);
            newItem.name = item.name.replace(match[0], translated);
          }
        }
      }

      return newItem;
    });
  }, [series, t]);

  const today = formatDateTime(Date.now(), "DISPLAY_WITH_TIME");
  const formatValue = (value?: number | null) => {
    if (value === null || value === undefined) return;
    if (value === 0) return "0";

    const rounded = Number(value.toFixed(1));
    return rounded.toLocaleString();
  };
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
          second: "%H:%M:%S",
          minute: "%H:%M",
          hour: "%H:%M",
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
          const pointX = this.x as number;
          let html = `
      <div style="font-size:13px">
        <div style="margin-bottom:6px;">
          ${
            is3060
              ? `<div style="font-weight:600;">${formatDateTime(pointX, "DATE_TIME_YMD_HM")}</div>`
              : `<span style="margin-left:8px;">
               ${Highcharts.dateFormat(format, pointX)}
          </span>`
          }
        </div>
`;
          this.points?.forEach((point) => {
            const suffix = (point.series.options as any)?.valueSuffix ?? "";

            const series = point.series;

            if (series.type === "candlestick") {
              const p: any = point;

              const high = p.high ?? p.options?.high ?? 0;
              const low = p.low ?? p.options?.low ?? 0;

              html += `
        <div>
          <span style="color:${point.color}; font-weight:600">
            ${series.name}
          </span>
          &nbsp; High:
          ${formatValue(high)}${suffix},
          &nbsp; Low:
           ${formatValue(low)}${suffix},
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
        column: {
          stacking: "normal",
          pointWidth: 5,
        },
        line: {
          tooltip: {
            xDateFormat: "%Y/%m/%d %H:%M",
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

  return (
    <HighchartsReact
      highcharts={Highcharts}
      constructorType="stockChart"
      options={options}
      immutable
    />
  );
};
