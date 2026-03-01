import Highcharts from "highcharts/highstock";
import HighchartsReact from "highcharts-react-official";
import React from "react";

import { adjustPiYOffset } from "./o-management-realtime-chart-adjust-y-offset";
import { buildPiTooltipFormatter } from "./o-management-realtime-chart-helper";

import { AChartLegend } from "@/components/atoms/a-chart";
import { useChartLegend } from "@/hooks";
import { useChartOptions } from "@/hooks/use-chart-options";
import {
  MGRealTimeSyncMode,
  type MGRealTimeChartOutput,
  type MGRealTimeSyncModeType,
} from "@/types";

interface PiChartProps {
  chartData: MGRealTimeChartOutput["pi"];
  range: MGRealTimeChartOutput["xRange"];
  height: number;
  syncMode: MGRealTimeSyncModeType;
  chartRef: React.RefObject<HighchartsReact.RefObject | null>;
  aiChartRef: React.RefObject<HighchartsReact.RefObject | null>;
  rangeSelector: Highcharts.RangeSelectorOptions;
}

export const OManagementRealtimePiChart = React.memo(
  ({ chartData, height, syncMode, chartRef, aiChartRef, rangeSelector, range }: PiChartProps) => {
    const syncToggleRef = React.useRef(false);
    const { units } = chartData;

    const handleAfterToggle = (_series: Highcharts.Series, visibleStates: boolean[]) => {
      const chart = chartRef.current?.chart;
      if (!chart) return;

      const { offsets, titles } = adjustPiYOffset(units, visibleStates);
      offsets.forEach((offset, i) => {
        chart.yAxis[i]?.update({ offset, title: { text: titles[i] } }, false);
      });
      chart.redraw();
    };

    const {
      items: legendItems,
      initLegend,
      handleToggle,
    } = useChartLegend(
      chartRef,
      React.useCallback((s: Highcharts.Series) => s.type === "column", []),
      handleAfterToggle,
    );

    React.useEffect(() => {
      initLegend();
    }, [initLegend, chartData.series.length]);

    // ✅ FIX: Options chỉ dùng cho lần mount đầu tiên
    const initialOptions = React.useMemo<Highcharts.Options>(
      () => ({
        chart: {
          animation: false,
          height,
        },
        rangeSelector,
        tooltip: {
          shared: true,
          formatter: buildPiTooltipFormatter(units),
        },
        xAxis: {
          min: range?.min,
          max: range?.max,
          dateTimeLabelFormats: {
            second: "%y-%m-%d<br/>%H:%M:%S",
            minute: "%y-%m-%d<br/>%H:%M",
            hour: "%y-%m-%d<br/>%H:%M",
            day: "%y-%m-%d<br/>%H:%M",
            week: "%Y-%m-%d<br/>\u3000",
            month: "%Y-%m<br/>\u3000",
            year: "%Y<br/>\u3000",
          },
          events: {
            setExtremes(e) {
              if (syncMode !== MGRealTimeSyncMode.SYNC) return;
              if (syncToggleRef.current) {
                syncToggleRef.current = false;
                return;
              }
              const aiChart = aiChartRef?.current?.chart;
              if (!aiChart) return;
              syncToggleRef.current = true;
              aiChart.xAxis[0].setExtremes(e.min, e.max);
            },
          },
        },
        yAxis: chartData.yAxis,
        series: chartData.series,
      }),
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [],
    );

    const options = useChartOptions(initialOptions);

    // ✅ FIX: Update chart thủ công khi data thay đổi
    const isFirstRender = React.useRef(true);
    React.useEffect(() => {
      if (isFirstRender.current) {
        isFirstRender.current = false;
        return;
      }
      const chart = chartRef.current?.chart;
      if (!chart) return;

      chartData.yAxis.forEach((yAxisOpt, i) => {
        if (chart.yAxis[i]) {
          chart.yAxis[i].update(yAxisOpt, false);
        }
      });

      chartData.series.forEach((seriesOpt, i) => {
        const existingSeries = chart.series[i];
        if (existingSeries && "data" in seriesOpt) {
          existingSeries.setData((seriesOpt as any).data, false, false, false);
        }
      });

      if (range) {
        chart.xAxis[0]?.setExtremes(range.min, range.max, false);
      }

      chart.tooltip.update({
        formatter: buildPiTooltipFormatter(units),
      });

      chart.redraw(false);
      initLegend();
    }, [chartData, range, units, chartRef, initLegend]);

    return (
      <div className="relative w-full">
        <AChartLegend items={legendItems} onToggle={handleToggle} />
        <HighchartsReact
          ref={chartRef}
          highcharts={Highcharts}
          constructorType="stockChart"
          options={options}
          immutable // ✅ FIX
        />
      </div>
    );
  },
);
