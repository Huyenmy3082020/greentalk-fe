import { useTranslation } from "react-i18next";

import { OManagementHistoryAiChart } from "./o-management-history-ai-chart";
import { OManagementGraphHistoryHeader } from "./o-management-history-header";
import { OManagementHistoryPiChart } from "./o-management-history-pi-chart";
import { OManagementGraphHistoryStats } from "./o-management-history-stats";
import { useManagementHistory } from "./use-management-history-data";

import { MTimePeriodSelector } from "@/components/molecules/m-time-period-selector";
import { Card, CardContent } from "@/components/ui/card";
import { type DemandPointSelect, type MGHistoryZoomType } from "@/types";

interface Props {
  selectedPoints: DemandPointSelect[];
  currentTime: number;
}

export const OManagementGraphHistory = ({ selectedPoints, currentTime }: Props) => {
  const { t } = useTranslation("management-graph");
  const {
    chartData,
    historyData,
    isChartLoading,
    period,
    syncMode,
    handleChangePeriod,
    handleChangeSyncMode,
    aiZoomKey,
    piZoomKey,
    zoomPeriods,
    handleAiZoomChange,
    handlePiZoomChange,
    shouldShowAiChart,
    shouldShowPiChart,
    aiChartRef,
    piChartRef,
    handleAiSetExtremes,
    handlePiSetExtremes,
  } = useManagementHistory({ selectedPoints, currentTime });

  return (
    <div className="flex flex-col gap-4">
      <OManagementGraphHistoryHeader
        period={period}
        syncMode={syncMode}
        onChangePeriod={handleChangePeriod}
        onChangeSyncMode={handleChangeSyncMode}
      />
      <OManagementGraphHistoryStats
        selectedPoints={selectedPoints}
        pointProperty={historyData?.pointProperty}
      />

      {shouldShowAiChart && (
        <Card className="p-0 border-0">
          <CardContent className="p-4 flex flex-col gap-0">
            <div className="flex items-center justify-between">
              <MTimePeriodSelector<MGHistoryZoomType>
                label={t("zoom")}
                period={aiZoomKey}
                onPeriodChange={handleAiZoomChange}
                periods={zoomPeriods}
              />
            </div>
            <OManagementHistoryAiChart
              chartRef={aiChartRef}
              data={chartData.ai}
              period={period}
              onSetExtremes={handleAiSetExtremes}
              hasPi={shouldShowPiChart}
              isLoading={isChartLoading}
            />
          </CardContent>
        </Card>
      )}

      {shouldShowPiChart && (
        <Card className="p-0 border-0">
          <CardContent className="p-4 flex flex-col gap-0">
            <div className="flex items-center justify-between">
              <MTimePeriodSelector<MGHistoryZoomType>
                label={t("zoom")}
                period={piZoomKey}
                onPeriodChange={handlePiZoomChange}
                periods={zoomPeriods}
              />
            </div>
            <OManagementHistoryPiChart
              chartRef={piChartRef}
              data={chartData.pi}
              period={period}
              onSetExtremes={handlePiSetExtremes}
              hasAi={shouldShowAiChart}
              isLoading={isChartLoading}
            />
          </CardContent>
        </Card>
      )}
    </div>
  );
};
