import { OManagementRealtimeChartContainer } from "./o-management-realtime-chart-container";
import { OManagementRealtimeHeader } from "./o-management-realtime-header";
import { OManagementRealtimeStats } from "./o-management-realtime-stats";
import { useManagementRealtimeData } from "./use-management-realtime-data";

import type { DemandPointSelect } from "@/types";

import HighchartsProvider from "@/providers/highcharts";

interface Props {
  selectedPoints: DemandPointSelect[];
  currentTime: number;
}
export const OManagementRealtime = ({ selectedPoints, currentTime }: Props) => {
  const {
    data,
    chartOutput,
    shouldShowAiChart,
    shouldShowPiChart,
    isChartLoading,
    isRefetching,
    zoomOptions,
    refetchRealTime,
  } = useManagementRealtimeData({
    selectedPoints,
    currentTime,
  });
  return (
    <HighchartsProvider>
      <div className="flex flex-col gap-4">
        <OManagementRealtimeHeader
          isLoading={isChartLoading}
          isRefetching={isRefetching}
          onRefetchRealTime={refetchRealTime}
          zoomOptions={zoomOptions}
        />
        <OManagementRealtimeStats data={data} />
        <OManagementRealtimeChartContainer
          chartOutput={chartOutput}
          shouldShowAiChart={shouldShowAiChart}
          shouldShowPiChart={shouldShowPiChart}
          isLoading={isChartLoading}
          zoomOptions={zoomOptions}
        />
      </div>
    </HighchartsProvider>
  );
};
