import Highcharts from "highcharts/highstock";
import React from "react";
import { useTranslation } from "react-i18next";

import { getPowerChartOptions } from "./power-chart-options";
import { getDefaultPowerChartOptions } from "./power-chart.helper";

import type HighchartsReact from "highcharts-react-official";

import { AChartWrapper } from "@/components/atoms/a-chart";
import { useComposedRefs } from "@/lib/compose-refs";
import { EMPTY_SERIES } from "@/lib/constants";
import { ODChartColor, type ODProcessedPowerData } from "@/types";

interface Props {
  data: ODProcessedPowerData | null;
  isOneDay: boolean;
}

const CHART_HEIGHT = 430;

export const PowerChart = React.forwardRef<HighchartsReact.RefObject, Props>(
  ({ data, isOneDay }, ref) => {
    const { t, i18n } = useTranslation("official-demand");
    const innerRef = React.useRef<HighchartsReact.RefObject>(null);

    const composedRef = useComposedRefs(ref, innerRef);

    const extremes = React.useMemo(() => {
      const totalPoints = data?.seriesData.length ?? 0;
      if (totalPoints === 0) return { min: undefined, max: undefined };

      const firstTimestamp = data?.seriesData[0]?.[0];
      const lastTimestamp = data?.seriesData[totalPoints - 1]?.[0];

      if (!firstTimestamp || !lastTimestamp) {
        return { min: undefined, max: undefined };
      }

      if (isOneDay) {
        return {
          min: lastTimestamp - 24 * 60 * 60 * 1000,
          max: lastTimestamp,
        };
      }

      return {
        min: firstTimestamp,
        max: lastTimestamp,
      };
    }, [data?.seriesData, isOneDay]);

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
        extremes,
        language: i18n.language,
      });
    }, [t, data, extremes, i18n.language]);

    React.useEffect(() => {
      const chart = innerRef.current?.chart;
      if (!chart) return;

      const rafId = requestAnimationFrame(() => {
        chart.setSize(undefined, CHART_HEIGHT, false);
        chart.reflow();
      });

      return () => cancelAnimationFrame(rafId);
    }, [isOneDay, data, i18n.language]);

    return (
      <div className="h-full">
        <AChartWrapper
          highcharts={Highcharts}
          options={options}
          chartRef={composedRef}
          containerProps={{ style: { height: CHART_HEIGHT } }}
        />
      </div>
    );
  },
);
