import React from "react";
import { useTranslation } from "react-i18next";
import { useShallow } from "zustand/shallow";

import { buildChartConfig, getTimeTypeByPeriod } from "./o-management-realtime-chart.helper";
import {
  DEFAULT_MANUAL_SCALE,
  REALTIME_UPDATE_INTERVAL_SECONDS,
  REALTIME_POINT_CLASS_AI,
  REALTIME_POINT_CLASS_PI,
} from "./o-management-realtime.constant";

import { DEMAND_POINT_AVG_COLORS, DEMAND_POINT_SELECTED_COLORS } from "@/lib/configs";
import { useManagementRealtimeQuery } from "@/services/hooks";
import { useMGRealTimeStore } from "@/stores";
import {
  MGRealTimePeriod,
  MGRealTimeView,
  type DemandPointSelect,
  type MGRealTimeChartOutput,
  type MGRealTimePeriodType,
  type MGRealtimeGraphInfoQueryParams,
  type MGRealtimeGraphInfoResponse,
} from "@/types";

type MGRealtimeRecordLike = {
  pointId?: number;
  dataDate?: string;
  [key: string]: unknown;
};

/**
 * Build a stable signature for grouped records to detect meaningful payload changes.
 */
const buildGroupSignature = (
  recordsByPoint: MGRealtimeRecordLike[][],
  tailKeys: string[],
): string => {
  let totalRecords = 0;
  const tokens: string[] = [];

  for (let index = 0; index < recordsByPoint.length; index += 1) {
    const records = Array.isArray(recordsByPoint[index]) ? recordsByPoint[index] : [];
    const size = records.length;
    totalRecords += size;

    if (size === 0) {
      tokens.push("empty");
      continue;
    }

    const firstRecord = records[0];
    const lastRecord = records[size - 1];
    const pointId = Number(lastRecord?.pointId ?? firstRecord?.pointId ?? Number.NaN);
    const firstDate = String(firstRecord?.dataDate ?? "");
    const lastDate = String(lastRecord?.dataDate ?? "");
    const tailToken = tailKeys
      .map((key) => {
        const value = lastRecord?.[key];
        return Number.isFinite(Number(value)) ? Number(value) : String(value ?? "");
      })
      .join(",");

    tokens.push(
      `${Number.isFinite(pointId) ? pointId : "x"}:${size}:${firstDate}:${lastDate}:${tailToken}`,
    );
  }

  return `${totalRecords}#${tokens.join("|")}`;
};

/**
 * Select analog groups by period.
 */
const selectAnalogGroupsByPeriod = (
  payload: MGRealtimeGraphInfoResponse,
  period: MGRealTimePeriodType,
): MGRealtimeRecordLike[][] => {
  if (period === MGRealTimePeriod.TIME) return payload.analogDataHourly as MGRealtimeRecordLike[][];
  if (period === MGRealTimePeriod.DAY) return payload.analogDataDaily as MGRealtimeRecordLike[][];
  return payload.analogDataMonthly as MGRealtimeRecordLike[][];
};

/**
 * Select pulse groups by period.
 */
const selectPulseGroupsByPeriod = (
  payload: MGRealtimeGraphInfoResponse,
  period: MGRealTimePeriodType,
): MGRealtimeRecordLike[][] => {
  if (period === MGRealTimePeriod.TIME) return payload.pulseDataHourly as MGRealtimeRecordLike[][];
  if (period === MGRealTimePeriod.DAY) return payload.pulseDataDaily as MGRealtimeRecordLike[][];
  return payload.pulseDataMonthly as MGRealtimeRecordLike[][];
};

/**
 * Pick analog tail keys used in signature by period.
 */
const getAnalogTailKeysByPeriod = (period: MGRealTimePeriodType): string[] => {
  if (period === MGRealTimePeriod.TIME) {
    return ["analogHourlyAverage", "analogHourlyMax", "analogHourlyMin"];
  }
  if (period === MGRealTimePeriod.DAY) {
    return ["analogDailyAverage", "analogDailyMax", "analogDailyMin"];
  }
  return ["analogMonthlyAverage", "analogMonthlyMax", "analogMonthlyMin"];
};

/**
 * Pick pulse tail keys used in signature by period.
 */
const getPulseTailKeysByPeriod = (period: MGRealTimePeriodType): string[] => {
  if (period === MGRealTimePeriod.TIME) return ["pulseValueHour"];
  if (period === MGRealTimePeriod.DAY) return ["pulseValueDay"];
  return ["pulseValueMonth"];
};

/**
 * Build chart payload signature for memoized chart output cache.
 */
const buildChartPayloadSignature = (
  payload: MGRealtimeGraphInfoResponse,
  period: MGRealTimePeriodType,
  tickMode: string,
  scaleMode: string,
  labels: { average: string; lostData: string; pointClassAi: string; pointClassPi: string },
): string => {
  const analogSignature = buildGroupSignature(
    selectAnalogGroupsByPeriod(payload, period),
    getAnalogTailKeysByPeriod(period),
  );
  const pulseSignature = buildGroupSignature(
    selectPulseGroupsByPeriod(payload, period),
    getPulseTailKeysByPeriod(period),
  );

  return [
    period,
    tickMode,
    scaleMode,
    Number(payload.manualScale ?? DEFAULT_MANUAL_SCALE),
    payload.lastUpdate ?? "",
    payload.pointProperties.length,
    payload.analogPointProperty.length,
    payload.pulsePointProperty.length,
    payload.graphColors?.join(",") ?? "",
    payload.averageColors?.join(",") ?? "",
    labels.average,
    labels.lostData,
    labels.pointClassAi,
    labels.pointClassPi,
    analogSignature,
    pulseSignature,
  ].join("::");
};

const CHART_OUTPUT_CACHE_LIMIT = 6;
const chartOutputBySignatureCache = new Map<string, MGRealTimeChartOutput>();

/**
 * Insert chart output into LRU-like cache with size guard.
 */
const setChartOutputCache = (signature: string, output: MGRealTimeChartOutput): void => {
  if (chartOutputBySignatureCache.has(signature)) {
    chartOutputBySignatureCache.delete(signature);
  }

  chartOutputBySignatureCache.set(signature, output);

  while (chartOutputBySignatureCache.size > CHART_OUTPUT_CACHE_LIMIT) {
    const oldestKey = chartOutputBySignatureCache.keys().next().value;
    if (!oldestKey) break;
    chartOutputBySignatureCache.delete(oldestKey);
  }
};

interface Props {
  selectedPoints: DemandPointSelect[];
}

/**
 * Query realtime payload and convert it into optimized chart input/output structures.
 */
export const useManagementRealtimeData = ({ selectedPoints }: Props) => {
  const { t } = useTranslation("management-graph");
  const { groupId, view, period, scaleMode, tickMode, syncMode } = useMGRealTimeStore(
    useShallow((state) => ({
      view: state.view,
      groupId: state.groupId,
      period: state.period,
      syncMode: state.syncMode,
      scaleMode: state.scaleMode,
      tickMode: state.tickMode,
    })),
  );

  const queryParams: MGRealtimeGraphInfoQueryParams = React.useMemo(() => {
    const timeType = getTimeTypeByPeriod(period);
    const parsedGroupId = groupId ? Number(groupId) : undefined;

    if (view === MGRealTimeView.POINT) {
      const pointIds = selectedPoints?.map((point) => point.pointId);
      return {
        pointIds,
        timeType,
      };
    }

    return {
      timeType,
      groupId:
        typeof parsedGroupId === "number" && Number.isFinite(parsedGroupId)
          ? parsedGroupId
          : undefined,
    };
  }, [groupId, period, selectedPoints, view]);

  const hasQueryTarget = React.useMemo(() => {
    if (view === MGRealTimeView.POINT) {
      return (selectedPoints?.length ?? 0) > 0;
    }

    const parsedGroupId = groupId ? Number(groupId) : Number.NaN;
    return Number.isFinite(parsedGroupId);
  }, [groupId, selectedPoints, view]);

  const queryKeyMeta = React.useMemo(() => {
    return {
      scaleMode,
      tickMode,
    };
  }, [scaleMode, tickMode]);

  const { data, isLoading, isFetching, refetch } = useManagementRealtimeQuery({
    view,
    queryParams,
    queryKeyMeta,
    options: {
      staleTime: 0,
      gcTime: 0,
      refetchInterval: REALTIME_UPDATE_INTERVAL_SECONDS * 1000,
      refetchIntervalInBackground: true,
      refetchOnWindowFocus: false,
    },
  });

  const labels = React.useMemo(() => {
    return {
      average: t("average"),
      lostData: "N/A",
      pointClassAi: REALTIME_POINT_CLASS_AI,
      pointClassPi: REALTIME_POINT_CLASS_PI,
    };
  }, [t]);

  const normalizedPayload = React.useMemo<MGRealtimeGraphInfoResponse | null>(() => {
    if (!data) return null;

    const graphColors =
      data.graphColors && data.graphColors.length > 0
        ? data.graphColors
        : [...DEMAND_POINT_SELECTED_COLORS];
    const averageColors =
      data.averageColors && data.averageColors.length > 0
        ? data.averageColors
        : [...DEMAND_POINT_AVG_COLORS];
    const manualScale = Number.isFinite(Number(data.manualScale))
      ? Number(data.manualScale)
      : DEFAULT_MANUAL_SCALE;

    return {
      ...data,
      pointProperties: Array.isArray(data.pointProperties) ? data.pointProperties : [],
      analogPointProperty: Array.isArray(data.analogPointProperty) ? data.analogPointProperty : [],
      pulsePointProperty: Array.isArray(data.pulsePointProperty) ? data.pulsePointProperty : [],
      analogDataHourly: Array.isArray(data.analogDataHourly) ? data.analogDataHourly : [],
      analogDataDaily: Array.isArray(data.analogDataDaily) ? data.analogDataDaily : [],
      analogDataMonthly: Array.isArray(data.analogDataMonthly) ? data.analogDataMonthly : [],
      pulseDataHourly: Array.isArray(data.pulseDataHourly) ? data.pulseDataHourly : [],
      pulseDataDaily: Array.isArray(data.pulseDataDaily) ? data.pulseDataDaily : [],
      pulseDataMonthly: Array.isArray(data.pulseDataMonthly) ? data.pulseDataMonthly : [],
      graphColors,
      averageColors,
      manualScale,
    };
  }, [data]);

  const chartOutput = React.useMemo<MGRealTimeChartOutput | null>(() => {
    if (!hasQueryTarget) return null;
    if (!normalizedPayload) return null;

    const payloadSignature = buildChartPayloadSignature(
      normalizedPayload,
      period,
      tickMode,
      scaleMode,
      labels,
    );

    const cachedOutput = chartOutputBySignatureCache.get(payloadSignature);
    if (cachedOutput) return cachedOutput;

    const output = buildChartConfig(
      {
        period,
        pointProperties: normalizedPayload.pointProperties,
        analogPointProperties: normalizedPayload.analogPointProperty,
        pulsePointProperties: normalizedPayload.pulsePointProperty,
        graphColors: normalizedPayload.graphColors ?? [...DEMAND_POINT_SELECTED_COLORS],
        averageColors: normalizedPayload.averageColors ?? [...DEMAND_POINT_AVG_COLORS],
        tickMode,
        scaleMode,
        manualScale: normalizedPayload.manualScale ?? DEFAULT_MANUAL_SCALE,
        labels,
      },
      normalizedPayload,
    );

    setChartOutputCache(payloadSignature, output);
    return output;
  }, [hasQueryTarget, labels, normalizedPayload, period, scaleMode, tickMode]);

  const isChartLoading = hasQueryTarget && isLoading && chartOutput === null;
  const isRefetching = hasQueryTarget && isFetching && !isLoading;
  const hasAiChart = Boolean(chartOutput?.hasAi);
  const hasPiChart = Boolean(chartOutput?.hasPi);

  const [lastVisibleCharts, setLastVisibleCharts] = React.useState({
    hasAi: false,
    hasPi: false,
  });

  React.useEffect(() => {
    if (!data) return;

    setLastVisibleCharts({
      hasAi: hasAiChart,
      hasPi: hasPiChart,
    });
  }, [data, hasAiChart, hasPiChart]);

  const shouldShowAiChart =
    hasAiChart || (isChartLoading && (lastVisibleCharts.hasAi || !lastVisibleCharts.hasPi));
  const shouldShowPiChart = hasPiChart || (isChartLoading && lastVisibleCharts.hasPi);

  return {
    data,
    syncMode,
    tickMode,
    period,
    chartOutput,
    shouldShowAiChart,
    shouldShowPiChart,
    isChartLoading,
    isRefetching,
    refetchRealTime: refetch,
  };
};
