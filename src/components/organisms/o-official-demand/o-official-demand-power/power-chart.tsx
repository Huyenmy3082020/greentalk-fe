import Highcharts from "highcharts/highstock";
import React from "react";
import { useTranslation } from "react-i18next";

import { OD_POWER_CHART_HEIGHT } from "./o-official-demand-power.constants";
import { getPowerChartOptions } from "./power-chart-options";
import { getDefaultPowerChartOptions } from "./power-chart.helper";

import type HighchartsReact from "highcharts-react-official";

import { AChartWrapper } from "@/components/atoms/a-chart";
import { useComposedRefs } from "@/lib/compose-refs";
import { EMPTY_SERIES } from "@/lib/constants";
import { ODChartColor, type ODProcessedPowerData } from "@/types";

interface Props {
  data: ODProcessedPowerData | null;
  onSetExtremes: Highcharts.XAxisEventsOptions["setExtremes"];
}

export const PowerChart = React.forwardRef<HighchartsReact.RefObject, Props>(
  ({ data, onSetExtremes }, ref) => {
    const { t, i18n } = useTranslation("official-demand");
    const innerRef = React.useRef<HighchartsReact.RefObject>(null);

    const composedRef = useComposedRefs(ref, innerRef);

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
        language: i18n.language,
        onSetExtremes,
      });
    }, [t, data, i18n.language, onSetExtremes]);

    return (
      <div className="h-full min-h-[430px] h-[430px]">
        <AChartWrapper
          highcharts={Highcharts}
          options={options}
          chartRef={composedRef}
          containerProps={{
            style: { height: OD_POWER_CHART_HEIGHT, minHeight: OD_POWER_CHART_HEIGHT },
          }}
        />
      </div>
    );
  },
);
