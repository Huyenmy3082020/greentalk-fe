import { keepPreviousData } from "@tanstack/react-query";
import React from "react";
import { useTranslation } from "react-i18next";
import { useShallow } from "zustand/shallow";

import { buildChartConfig, getTimeTypeByPeriod } from "./o-management-realtime-chart-helper";
import {
  buildRangeSelectorConfig,
  getZoomIndexByKey,
} from "./o-management-realtime-range-selector";
import {
  DEFAULT_MANUAL_SCALE,
  REALTIME_POINT_CLASS_AI,
  REALTIME_POINT_CLASS_PI,
} from "./o-management-realtime.constant";

import { DEMAND_POINT_AVG_COLORS, DEMAND_POINT_SELECTED_COLORS } from "@/lib/configs";
import { useManagementRealtimeQuery } from "@/services/hooks";
import { useMGRealTimeStore } from "@/stores";
import {
  MGRealTimeView,
  type DemandPointSelect,
  type MGChartBuildInput,
  type MGRealTimeChartOutput,
  type MGRealtimeGraphInfoQueryParams,
} from "@/types";

interface Props {
  selectedPoints: DemandPointSelect[];
}
export const useManagementRealtimeData = ({ selectedPoints }: Props) => {
  const { t } = useTranslation("management-graph");
  const { groupId, view, period, scaleMode, tickMode, zoomKey, syncMode } = useMGRealTimeStore(
    useShallow((state) => ({
      view: state.view,
      groupId: state.groupId,
      period: state.period,
      syncMode: state.syncMode,
      scaleMode: state.scaleMode,
      tickMode: state.tickMode,
      zoomKey: state.zoomKey,
    })),
  );

  const queryParams: MGRealtimeGraphInfoQueryParams = React.useMemo(() => {
    const timeType = getTimeTypeByPeriod(period);
    const parsedGroupId = groupId ? Number(groupId) : undefined;
    if (view === MGRealTimeView.POINT) {
      const pointIds = selectedPoints?.map((p) => p.pointId);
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
  }, [selectedPoints, period, view, groupId]);

  const { data, isLoading, isFetching, refetch } = useManagementRealtimeQuery({
    view,
    queryParams,
    options: {
      placeholderData: keepPreviousData,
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

  const [chartOutput, setChartOutput] = React.useState<MGRealTimeChartOutput | null>(null);
  const [isPending, startTransition] = React.useTransition();

  // React.useEffect(() => {
  //   if (!data) return;

  //   const input: MGChartBuildInput = {
  //     period,
  //     pointProperties: normalizedRealtimeData.pointProperties,
  //     analogPointProperties: normalizedRealtimeData.analogPointProperties,
  //     pulsePointProperties: normalizedRealtimeData.pulsePointProperties,
  //     analogData: normalizedRealtimeData.analogData,
  //     pulseData: normalizedRealtimeData.pulseData,
  //     graphColors: [...DEMAND_POINT_SELECTED_COLORS],
  //     averageColors: [...DEMAND_POINT_AVG_COLORS],
  //     yGroup: tickMode === MGRealTimeTickMode.UNIT,
  //     zeroFlag: scaleMode === MGRealTimeScaleMode.MANUAL,
  //     manualScale: DEFAULT_MANUAL_SCALE,
  //     tickMode,
  //     scaleMode,
  //     labels,
  //   }

  //   startTransition(() => {
  //     setChartOutput(buildManagementGraphCharts(input));
  //   });
  // }, [data, period, tickMode, scaleMode, labels, normalizedRealtimeData]);

  console.log("chartOutput", chartOutput);
  React.useEffect(() => {
    if (!data) return;

    const input: MGChartBuildInput = {
      period,
      pointProperties: data.pointProperties,
      analogPointProperties: data.analogPointProperty,
      pulsePointProperties: data.pulsePointProperty,
      graphColors: [...DEMAND_POINT_SELECTED_COLORS],
      averageColors: [...DEMAND_POINT_AVG_COLORS],
      tickMode,
      scaleMode,
      manualScale: DEFAULT_MANUAL_SCALE,
      labels,
    };

    startTransition(() => {
      setChartOutput(buildChartConfig(input, data));
    });
  }, [data, period, tickMode, scaleMode, labels]);

  const rangeSelectorConfig = React.useMemo(() => {
    const zoomLabels = {
      twelveHours: t("zoom12Hours"),
      oneDay: t("zoom1Day"),
      oneWeek: t("zoom1Week"),
      oneMonth: t("zoom1Month"),
      threeMonths: t("zoom3Months"),
      halfYear: t("zoomHalfYear"),
      oneYear: t("zoom1Year"),
      threeYears: t("zoom3Years"),
    };
    const selectedIndex = getZoomIndexByKey(period, zoomKey);
    return buildRangeSelectorConfig(period, zoomLabels, selectedIndex);
  }, [period, zoomKey, t]);

  const isChartLoading = isLoading || isPending || chartOutput === null;
  const isRefetching = isFetching && !isLoading && !isPending;
  return {
    data,
    syncMode,
    tickMode,
    isChartLoading,
    isRefetching,
    refetchRealTime: refetch,
    chartOutput,
    rangeSelectorConfig,
  };
};
