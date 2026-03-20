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

import { ALoading } from "@/components/atoms/a-loading";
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
  currentTime?: number;
}

const ODPowerPeriod = {
  ONE_DAY: "oneDay",
} as const;

type ODPowerPeriodType = (typeof ODPowerPeriod)[keyof typeof ODPowerPeriod];
type ODPowerRangeAnchor = "left" | "right";

export const OfficialDemandPower = ({ currentPointSelected, currentTime }: Props) => {
  const { t, i18n } = useTranslation("official-demand");
  const chartRef = React.useRef<HighchartsReact.RefObject>(null);
  const initialOneDayAppliedRef = React.useRef<string | null>(null);
  const selectedPointId = currentPointSelected?.pointId;
  const [period, setPeriod] = React.useState<ODPowerPeriodType | undefined>(ODPowerPeriod.ONE_DAY);
  const [showChart, setShowChart] = React.useState(true);
  const navigatorRangeRef = React.useRef<{ min: number; max: number } | null>(null);

  const { data, isLoading, isFetching } = useODPowerQuery({
    currentTime,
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
    if (!data?.data) return null;
    const timingHourly = Number(data.data.timingHourly);
    return processPowerData(
      data.data,
      Number.isFinite(timingHourly) ? timingHourly : 0,
      data?.timestamp,
    );
  }, [data]);

  const getOneDayRange = React.useCallback(
    (anchor: ODPowerRangeAnchor = "right") => {
      const chart = chartRef.current?.chart;
      if (!chart) return null;

      const totalPoints = chartData?.seriesData.length ?? 0;
      if (totalPoints === 0) return null;

      const firstTimestamp = chartData?.seriesData[0]?.[0];
      const lastTimestamp = chartData?.seriesData[totalPoints - 1]?.[0];
      if (!firstTimestamp || !lastTimestamp) return null;

      const xAxis = chart.xAxis[0];
      if (!xAxis) return null;
      const extremes = xAxis.getExtremes();

      const dataMin = Number.isFinite(extremes.dataMin) ? extremes.dataMin : firstTimestamp;
      const dataMax = Number.isFinite(extremes.dataMax) ? extremes.dataMax : lastTimestamp;
      if (!Number.isFinite(dataMin) || !Number.isFinite(dataMax)) return null;

      const currentRange = navigatorRangeRef.current;
      const currentMinRaw =
        currentRange?.min && Number.isFinite(currentRange?.min) ? currentRange.min : extremes.min;
      const currentMaxRaw =
        currentRange?.max && Number.isFinite(currentRange?.max) ? currentRange.max : extremes.max;

      const currentMin = Number.isFinite(currentMinRaw) ? currentMinRaw : dataMin;
      const currentMax = Number.isFinite(currentMaxRaw) ? currentMaxRaw : dataMax;
      const clampedMin = Math.min(Math.max(currentMin, dataMin), dataMax);
      const clampedMax = Math.min(Math.max(currentMax, dataMin), dataMax);

      let min = anchor === "left" ? clampedMin : clampedMax - OD_POWER_ONE_DAY_MS;
      let max = anchor === "left" ? clampedMin + OD_POWER_ONE_DAY_MS : clampedMax;

      if (min < dataMin) {
        min = dataMin;
        max = Math.min(dataMin + OD_POWER_ONE_DAY_MS, dataMax);
      }
      if (max > dataMax) {
        max = dataMax;
        min = Math.max(dataMax - OD_POWER_ONE_DAY_MS, dataMin);
      }

      return {
        min,
        max,
      };
    },
    [chartData?.seriesData],
  );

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
    if (!Number.isFinite(e.min) || !Number.isFinite(e.max)) return;

    navigatorRangeRef.current = {
      min: e.min,
      max: e.max,
    };
    const rangeMs = e.max - e.min;
    if (rangeMs > OD_POWER_ONE_DAY_MS) {
      setPeriod((prev) => (prev === undefined ? prev : undefined));
    }
  }, []);

  const handleApplyOneDayZoom = React.useCallback(
    (anchor: ODPowerRangeAnchor = "right"): boolean => {
      const chart = chartRef.current?.chart;
      const oneDayRange = getOneDayRange(anchor);
      if (!chart || !oneDayRange) return false;

      chart.xAxis[0].setExtremes(oneDayRange.min, oneDayRange.max, false);
      chart.redraw();
      setPeriod(ODPowerPeriod.ONE_DAY);
      return true;
    },
    [getOneDayRange],
  );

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
    initialOneDayAppliedRef.current = null;
  }, [selectedPointId, i18n.language]);

  React.useLayoutEffect(() => {
    if (period !== ODPowerPeriod.ONE_DAY) return;
    if (!showChart) return;
    if (!chartData) return;
    if (!selectedPointId) return;
    const initKey = `${selectedPointId}-${i18n.language}`;
    if (initialOneDayAppliedRef.current === initKey) return;

    let rafId = 0;
    let retryCount = 0;
    const MAX_RETRIES = 10;

    const applyInitialOneDay = () => {
      const applied = handleApplyOneDayZoom();
      if (applied) {
        initialOneDayAppliedRef.current = initKey;
        return;
      }

      if (retryCount >= MAX_RETRIES) return;
      retryCount += 1;
      rafId = requestAnimationFrame(applyInitialOneDay);
    };

    rafId = requestAnimationFrame(applyInitialOneDay);

    return () => cancelAnimationFrame(rafId);
  }, [period, showChart, chartData, handleApplyOneDayZoom, selectedPointId, i18n.language]);

  React.useEffect(() => {
    if (period !== undefined) return;
    if (!showChart) return;
    if (!chartData) return;
    if (!selectedPointId || data?.data?.pointId !== selectedPointId) return;

    const chart = chartRef.current?.chart;
    const axis = chart?.xAxis[0];
    const savedRange = navigatorRangeRef.current;
    if (!chart || !axis || !savedRange) return;

    const extremes = axis.getExtremes();
    const dataMin = Number.isFinite(extremes.dataMin) ? extremes.dataMin : savedRange.min;
    const dataMax = Number.isFinite(extremes.dataMax) ? extremes.dataMax : savedRange.max;

    const clampedMin = Math.min(Math.max(savedRange.min, dataMin), dataMax);
    const clampedMax = Math.min(Math.max(savedRange.max, dataMin), dataMax);
    if (clampedMax <= clampedMin) return;

    const currentMin = Number.isFinite(extremes.min) ? extremes.min : undefined;
    const currentMax = Number.isFinite(extremes.max) ? extremes.max : undefined;
    const EPSILON_MS = 1;
    if (
      currentMin !== undefined &&
      currentMax !== undefined &&
      Math.abs(currentMin - clampedMin) <= EPSILON_MS &&
      Math.abs(currentMax - clampedMax) <= EPSILON_MS
    ) {
      return;
    }

    const rafId = requestAnimationFrame(() => {
      axis.setExtremes(clampedMin, clampedMax, false);
      chart.redraw();
    });

    return () => cancelAnimationFrame(rafId);
  }, [period, showChart, chartData, selectedPointId, data?.data?.pointId, i18n.language]);

  React.useEffect(() => {
    const chart = chartRef.current?.chart;
    if (chart) {
      chart.redraw();
    }
  }, [data]);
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
                onPeriodChange={() =>
                  handleApplyOneDayZoom(period === undefined ? "left" : "right")
                }
                periods={periods}
              />
            </CardAction>
          </CardHeader>
          <CardContent
            className="px-4"
            style={{ height: OD_POWER_CHART_HEIGHT, minHeight: OD_POWER_CHART_HEIGHT }}
          >
            {isLoading ? (
              <div className="w-full h-full flex items-center justify-center">
                <ALoading className="size-8" />
              </div>
            ) : (
              <PowerChart
                key={`${selectedPointId ?? "od-power-empty"}-${i18n.language}`}
                ref={chartRef}
                data={chartData}
                onSetExtremes={handleSetExtremes}
              />
            )}
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
};
