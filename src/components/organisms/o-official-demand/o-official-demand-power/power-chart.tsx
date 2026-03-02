import Highcharts from "highcharts/highstock";
import React from "react";
import { useTranslation } from "react-i18next";

import { getPowerChartOptions, type ODPowerChartCategory } from "./power-chart-options";
import { OD_POWER_CHART_HEIGHT } from "./power-chart.constants";
import { getDefaultPowerChartOptions } from "./power-chart.helper";

import type HighchartsReact from "highcharts-react-official";

import { AChartWrapper } from "@/components/atoms/a-chart";
import { useComposedRefs } from "@/lib/compose-refs";
import { EMPTY_SERIES } from "@/lib/constants";
import { formatDateTime, getDateLocale } from "@/lib/helpers";
import { ODChartColor, type ODProcessedPowerData } from "@/types";

interface Props {
  data: ODProcessedPowerData | null;
  onSetExtremes: Highcharts.XAxisEventsOptions["afterSetExtremes"];
}

Highcharts.setOptions({
  global: { useUTC: false } as Highcharts.GlobalOptions,
});

const PowerChartComponent = React.forwardRef<HighchartsReact.RefObject, Props>(
  ({ data, onSetExtremes }, ref) => {
    const { t, i18n } = useTranslation("official-demand");
    const innerRef = React.useRef<HighchartsReact.RefObject>(null);

    const composedRef = useComposedRefs(ref, innerRef);
    const locale = React.useMemo(() => getDateLocale(i18n.language), [i18n.language]);

    const categories = React.useMemo<ODPowerChartCategory[]>(() => {
      if (!data?.seriesData?.length) return [];

      const seenTimestamp = new Set<number>();
      const nextCategories: ODPowerChartCategory[] = [];

      for (const [timestamp] of data.seriesData) {
        if (seenTimestamp.has(timestamp)) continue;
        seenTimestamp.add(timestamp);

        const date = formatDateTime(timestamp, "MONTH_DATE", locale);
        const hour = formatDateTime(timestamp, "HOUR", locale);
        const xAxisLabel = `${date}<br/>${hour}${t("hour")}`;

        let navigatorLabel = formatDateTime(timestamp, "MONTH_DATE", locale);
        try {
          navigatorLabel = new Intl.DateTimeFormat(i18n.language, {
            month: "short",
            day: "numeric",
          }).format(new Date(timestamp));
        } catch {
          // Keep date-fns fallback when locale code is not supported by Intl.
        }

        nextCategories.push({
          timestamp,
          xAxisLabel,
          navigatorLabel,
          tooltipLabel: `${formatDateTime(timestamp, "DISPLAY", locale)} ${formatDateTime(timestamp, "HOUR", locale)}${t("hour")}`,
        });
      }

      return nextCategories;
    }, [data, locale, t, i18n.language]);

    const options: Highcharts.Options = React.useMemo(() => {
      if (!data) return getDefaultPowerChartOptions();

      const columnsSeries: Highcharts.SeriesColumnOptions = {
        type: "column",
        name: data?.pointName ?? "",
        color: "var(--color-blue-500)",
        data: data.seriesData,
        borderWidth: 1,
        borderColor: "var(--color-blue-100)",
      };

      const flagsSeries: Highcharts.SeriesFlagsOptions[] = data?.lostDataTimestamps.map(
        (timestamp) => ({
          type: "flags",
          name: t("power.missingData"),
          color: ODChartColor.graph1,
          showInLegend: false,
          data: [
            {
              x: timestamp,
              title: EMPTY_SERIES,
            },
          ],
          shape: "squarepin",
          enableMouseTracking: false,
        }),
      );

      const series = [columnsSeries, ...flagsSeries];

      return getPowerChartOptions({
        t,
        data,
        series,
        categories,
        onSetExtremes,
      });
    }, [t, data, onSetExtremes, categories]);

    React.useEffect(() => {
      const chart = innerRef.current?.chart;
      if (!chart) return;

      const rafId = requestAnimationFrame(() => {
        chart.reflow();
        chart.redraw();
      });

      return () => cancelAnimationFrame(rafId);
    }, [i18n.language]);

    return (
      <div className="h-full min-h-[430px]">
        <AChartWrapper
          highcharts={Highcharts}
          options={options}
          chartRef={composedRef}
          constructorType="stockChart"
          updateArgs={[true, true, false]}
          containerProps={{
            style: { height: OD_POWER_CHART_HEIGHT, minHeight: OD_POWER_CHART_HEIGHT },
          }}
        />
      </div>
    );
  },
);

PowerChartComponent.displayName = "PowerChart";

export const PowerChart = React.memo(PowerChartComponent);
