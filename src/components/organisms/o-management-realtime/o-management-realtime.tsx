import { OManagementRealtimeChartContainer } from "./o-management-realtime-chart-container";
import { OManagementRealtimeHeader } from "./o-management-realtime-header";
import { OManagementRealtimeStats } from "./o-management-realtime-stats";
import { useManagementRealtimeData } from "./use-management-realtime-data";

import type { DemandPointSelect } from "@/types";

interface Props {
  selectedPoints: DemandPointSelect[];
}
export const OManagementRealtime = ({ selectedPoints }: Props) => {
  const {
    data,
    chartOutput,
    rangeSelectorConfig,
    syncMode,
    tickMode,
    isChartLoading,
    isRefetching,
    refetchRealTime,
  } = useManagementRealtimeData({
    selectedPoints,
  });
  return (
    <div className="flex flex-col gap-4">
      <OManagementRealtimeHeader
        isLoading={isChartLoading}
        isRefetching={isRefetching}
        onRefetchRealTime={refetchRealTime}
      />
      <OManagementRealtimeStats data={data} />
      <OManagementRealtimeChartContainer
        chartOutput={chartOutput}
        rangeSelectorConfig={rangeSelectorConfig}
        isChartLoading={isChartLoading}
        syncMode={syncMode}
        tickMode={tickMode}
      />
    </div>
  );
};
