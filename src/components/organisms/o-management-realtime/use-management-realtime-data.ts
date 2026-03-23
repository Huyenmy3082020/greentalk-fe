import React from "react";
import { useTranslation } from "react-i18next";
import { useShallow } from "zustand/shallow";

import {
  buildChartConfig,
  getTimeTypeByPeriod,
  getZoomOptions,
} from "./o-management-realtime-chart.helper";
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
  MGRealTimeView,
  type DemandPointSelect,
  type MGRealTimeChartOutput,
  type MGRealtimeGraphInfoQueryParams,
  type MGRealtimeGraphInfoResponse,
} from "@/types";

interface Props {
  selectedPoints: DemandPointSelect[];
  currentTime: number;
}

/**
 * Query realtime payload and convert it into optimized chart input/output structures.
 */
export const useManagementRealtimeData = ({ selectedPoints, currentTime }: Props) => {
  const { t } = useTranslation("management-graph");

  const { groupId, view, period, scaleMode, tickMode, syncMode, setZoomKey } = useMGRealTimeStore(
    useShallow((state) => ({
      view: state.view,
      groupId: state.groupId,
      period: state.period,
      syncMode: state.syncMode,
      scaleMode: state.scaleMode,
      tickMode: state.tickMode,
      setZoomKey: state.setZoomKey,
    })),
  );

  const [time, setTime] = React.useState<number>(currentTime);

  const zoomLabels = React.useMemo(
    () => ({
      twelveHours: t("zoom12Hours"),
      oneDay: t("zoom1Day"),
      oneWeek: t("zoom1Week"),
      oneMonth: t("zoom1Month"),
      threeMonths: t("zoom3Months"),
      halfYear: t("zoomHalfYear"),
      oneYear: t("zoom1Year"),
      threeYears: t("zoom3Years"),
    }),
    [t],
  );

  const zoomOptions = React.useMemo(() => getZoomOptions(period, zoomLabels), [period, zoomLabels]);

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

  const queryKeyMeta = React.useMemo(() => {
    return {
      scaleMode,
      tickMode,
      time,
    };
  }, [scaleMode, tickMode, time]);

  const { data, isLoading, isFetching } = useManagementRealtimeQuery({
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
    if (!normalizedPayload) return null;

    return buildChartConfig(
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
  }, [labels, normalizedPayload, period, scaleMode, tickMode]);

  const isChartLoading = isLoading && chartOutput === null;
  const isRefetching = isFetching && !isLoading;
  const hasAiChart = Boolean(chartOutput?.hasAi);
  const hasPiChart = Boolean(chartOutput?.hasPi);

  const [lastVisibleCharts, setLastVisibleCharts] = React.useState({
    hasAi: false,
    hasPi: false,
  });

  const refetchRealTime = () => {
    const today = new Date();
    setTime(today.getTime());
    const zoomFistKey = zoomOptions[0]?.key;
    if (zoomFistKey) {
      setZoomKey(zoomFistKey);
    }
  };

  React.useEffect(() => {
    if (!data) return;

    setLastVisibleCharts({
      hasAi: hasAiChart,
      hasPi: hasPiChart,
    });
  }, [data, hasAiChart, hasPiChart]);

  // Trigger api
  React.useEffect(() => {
    setTime(currentTime);
  }, [currentTime]);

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
    refetchRealTime,
    zoomOptions,
  };
};
