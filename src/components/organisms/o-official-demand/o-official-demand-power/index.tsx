import { ChevronUp } from "lucide-react";
import React from "react";
import { useTranslation } from "react-i18next";

import { OFFICIAL_DEMAND_POLLING_INTERVAL_MS } from "../o-official-demand.constants";

import { PowerChart } from "./power-chart";
import { OD_POWER_CHART_HEIGHT, OD_POWER_ONE_DAY_MS } from "./power-chart.constants";
import { processPowerData } from "./power-chart.helper";

import type { DemandPointSelect } from "@/types";
import type Highcharts from "highcharts/highstock";
import type HighchartsReact from "highcharts-react-official";

import { H6 } from "@/components/atoms/a-typography";
import {
  MTimePeriodSelector,
  type MTimePeriodSelectorItem,
} from "@/components/molecules/m-time-period-selector";
import { Card, CardAction, CardContent, CardHeader } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useODPowerQuery } from "@/services/hooks";

interface Props {
  currentPointSelected?: DemandPointSelect;
}

const ODPowerPeriod = {
  ONE_DAY: "oneDay",
} as const;

type ODPowerPeriodType = (typeof ODPowerPeriod)[keyof typeof ODPowerPeriod];

export const OfficialDemandPower = ({ currentPointSelected }: Props) => {
  const { t, i18n } = useTranslation("official-demand");
  const chartRef = React.useRef<HighchartsReact.RefObject>(null);
  const selectedPointId = currentPointSelected?.pointId;
  const [period, setPeriod] = React.useState<ODPowerPeriodType | undefined>(ODPowerPeriod.ONE_DAY);
  const [showChart, setShowChart] = React.useState(true);

  const { data, isLoading, isFetching } = useODPowerQuery({
    pathParams: {
      pointId: selectedPointId,
    },
    options: {
      enabled: !!selectedPointId,
      staleTime: 0,
      refetchInterval: OFFICIAL_DEMAND_POLLING_INTERVAL_MS,
    },
  });

  const chartData = React.useMemo(() => {
    if (!data) return null;
    const timingHourly = Number(data.timingHourly);
    return processPowerData(data, Number.isFinite(timingHourly) ? timingHourly : 0);
  }, [data]);

  const getOneDayRange = React.useCallback(() => {
    const totalPoints = chartData?.seriesData.length ?? 0;
    if (totalPoints === 0) return null;

    const lastTimestamp = chartData?.seriesData[totalPoints - 1]?.[0];
    if (!lastTimestamp) return null;

    return {
      min: lastTimestamp - OD_POWER_ONE_DAY_MS,
      max: lastTimestamp,
    };
  }, [chartData?.seriesData]);

  const periods: MTimePeriodSelectorItem<ODPowerPeriodType>[] = React.useMemo(
    () => [
      {
        key: ODPowerPeriod.ONE_DAY,
        label: t("power.oneDay"),
      },
    ],
    [t],
  );

  const handleSetExtremes = React.useCallback((e: Highcharts.AxisSetExtremesEventObject) => {
    if (e.min === undefined || e.max === undefined) return;

    const rangeMs = e.max - e.min;
    if (rangeMs > OD_POWER_ONE_DAY_MS) {
      setPeriod(undefined);
    }
  }, []);

  const handleApplyOneDayZoom = React.useCallback(() => {
    const chart = chartRef.current?.chart;
    const oneDayRange = getOneDayRange();
    if (!chart || !oneDayRange) return;

    chart.xAxis[0].setExtremes(oneDayRange.min, oneDayRange.max, false);
    chart.redraw();
    setPeriod(ODPowerPeriod.ONE_DAY);
  }, [getOneDayRange]);

  const isChartLoading = isLoading || isFetching;

  React.useEffect(() => {
    const chart = chartRef.current?.chart;
    if (!chart) return;

    if (isChartLoading) {
      chart.showLoading(t("chart.loadingData", { ns: "common" }));
    } else {
      chart.hideLoading();
    }
  }, [t, isChartLoading]);

  React.useEffect(() => {
    setPeriod(ODPowerPeriod.ONE_DAY);
  }, [selectedPointId]);

  React.useEffect(() => {
    if (period !== ODPowerPeriod.ONE_DAY) return;
    if (!showChart) return;
    if (!chartData) return;
    if (!selectedPointId || data?.pointId !== selectedPointId) return;

    const rafId = requestAnimationFrame(() => {
      handleApplyOneDayZoom();
    });

    return () => cancelAnimationFrame(rafId);
  }, [
    period,
    showChart,
    chartData,
    handleApplyOneDayZoom,
    selectedPointId,
    data?.pointId,
    i18n.language,
  ]);

  return (
    <div className="space-y-2">
      <div className="flex justify-between" onClick={() => setShowChart(!showChart)}>
        <H6>
          {t("power.title", {
            pointName: currentPointSelected?.pointName || "",
          })}
        </H6>
        <ChevronUp
          className={cn(
            "siz-6 text-gray-400 transition-all",
            !showChart ? "rotate-180" : "rotate-0",
          )}
        />
      </div>

      {showChart ? (
        <Card className="py-4 border-none">
          <CardHeader className="px-4">
            <CardAction>
              <MTimePeriodSelector<ODPowerPeriodType>
                key={period ?? "none"}
                label={t("power.zoom")}
                period={period}
                onPeriodChange={() => handleApplyOneDayZoom()}
                periods={periods}
              />
            </CardAction>
          </CardHeader>
          <CardContent
            className="px-4"
            style={{ height: OD_POWER_CHART_HEIGHT, minHeight: OD_POWER_CHART_HEIGHT }}
          >
            <PowerChart
              key={`${selectedPointId ?? "od-power-empty"}-${i18n.language}`}
              ref={chartRef}
              data={chartData}
              onSetExtremes={handleSetExtremes}
            />
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
};
