import React from "react";

import { OManagementRealtimeAiChart } from "./o-management-realtime-ai-chart";
import { OManagementRealtimePiChart } from "./o-management-realtime-pi-chart";
import {
  AI_CHART_HEIGHT,
  AI_CHART_HEIGHT_SPLIT,
  PI_CHART_HEIGHT,
  PI_CHART_HEIGHT_SPLIT,
} from "./o-management-realtime.constant";

import type {
  MGRealTimeChartOutput,
  MGRealTimeSyncModeType,
  MGRealTimeTickModeType,
} from "@/types";
import type HighchartsReact from "highcharts-react-official";

import { Card, CardContent } from "@/components/ui/card";

interface Props {
  chartOutput: MGRealTimeChartOutput | null;
  rangeSelectorConfig: Highcharts.RangeSelectorOptions;
  syncMode: MGRealTimeSyncModeType;
  tickMode: MGRealTimeTickModeType;
  isChartLoading?: boolean;
}

const OManagementRealTimeChartSkeleton = ({ height }: { height: number }) => (
  <div
    className="w-full animate-pulse rounded bg-gray-200"
    style={{ height }}
    aria-label="Loading chart..."
  />
);

export const OManagementRealtimeChartContainer = ({
  chartOutput,
  rangeSelectorConfig,
  syncMode,
  isChartLoading,
}: Props) => {
  // Ref để 2 chart sync xAxis với nhau
  const aiChartRef = React.useRef<HighchartsReact.RefObject | null>(null);
  const piChartRef = React.useRef<HighchartsReact.RefObject | null>(null);

  const hasAi = chartOutput?.hasAi ?? false;
  const hasPi = chartOutput?.hasPi ?? false;
  const isSplit = hasAi && hasPi;

  // Chiều cao chart theo layout
  // tương đương: css height trong code gốc
  const aiHeight = isSplit ? AI_CHART_HEIGHT_SPLIT : AI_CHART_HEIGHT;
  const piHeight = isSplit ? PI_CHART_HEIGHT_SPLIT : PI_CHART_HEIGHT;

  // --- Skeleton ---
  // Hiện khi chưa có chartOutput hoặc đang tính toán
  if (isChartLoading) {
    return (
      <div className="flex flex-col gap-2 w-full">
        {/* Hiện skeleton cho cả 2 vùng khi chưa biết hasAi/hasPi */}
        <OManagementRealTimeChartSkeleton height={aiHeight} />
        <OManagementRealTimeChartSkeleton height={piHeight} />
      </div>
    );
  }
  // Không có data
  if (!chartOutput) return null;

  return (
    <div className="flex flex-col w-full">
      {/* AiChart — hiện khi có Ai points */}
      {hasAi && (
        <Card className="border-0 p-0">
          <CardContent className="p-4 flex flex-col gap-4">
            <div style={{ height: aiHeight }}>
              <OManagementRealtimeAiChart
                chartData={chartOutput.ai}
                range={chartOutput.xRange}
                height={aiHeight}
                syncMode={syncMode}
                chartRef={aiChartRef}
                piChartRef={piChartRef}
                rangeSelector={rangeSelectorConfig}
              />
            </div>
          </CardContent>
        </Card>
      )}

      {/* PiChart — hiện khi có Pi points */}
      {hasPi && (
        <Card className="border-0 p-0">
          <CardContent className="p-4 flex flex-col gap-4">
            <div style={{ height: piHeight }}>
              <OManagementRealtimePiChart
                chartData={chartOutput.pi}
                range={chartOutput.xRange}
                height={piHeight}
                syncMode={syncMode}
                chartRef={piChartRef}
                aiChartRef={aiChartRef}
                rangeSelector={rangeSelectorConfig}
              />
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
