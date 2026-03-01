import Highcharts from "highcharts/highstock";
import HighchartsReact from "highcharts-react-official";
import React from "react";
import { useShallow } from "zustand/shallow";

import { adjustAiYOffset } from "./o-management-realtime-chart-adjust-y-offset";
import { buildAiTooltipFormatter } from "./o-management-realtime-chart-helper";

import { AChartLegend, AChartRangeSelector } from "@/components/atoms/a-chart";
import { RANGE_BUTTONS, useChartLegend, useChartRangeSelector } from "@/hooks";
import { useChartOptions } from "@/hooks/use-chart-options";
import { useMGRealTimeStore } from "@/stores";
import {
  MGRealTimeSyncMode,
  type MGRealTimeChartOutput,
  type MGRealTimeSyncModeType,
} from "@/types";

interface AiChartProps {
  chartData: MGRealTimeChartOutput["ai"];
  range: MGRealTimeChartOutput["xRange"];
  height: number;
  syncMode: MGRealTimeSyncModeType;
  chartRef: React.RefObject<HighchartsReact.RefObject | null>;
  piChartRef: React.RefObject<HighchartsReact.RefObject | null>;
  rangeSelector: Highcharts.RangeSelectorOptions;
}

export const OManagementRealtimeAiChart = React.memo(
  ({ chartData, height, syncMode, chartRef, piChartRef, rangeSelector, range }: AiChartProps) => {
    const syncToggleRef = React.useRef(false);
    const { units } = chartData;

    const { tickMode, setZoomKey } = useMGRealTimeStore(
      useShallow((state) => ({ tickMode: state.tickMode, setZoomKey: state.setZoomKey })),
    );

    const handleAfterToggle = (_series: Highcharts.Series, visibleStates: boolean[]) => {
      const chart = chartRef.current?.chart;
      if (!chart) return;

      const visibleByPoint: boolean[] = [];
      for (let i = 0; i < visibleStates.length; i += 2) {
        visibleByPoint.push((visibleStates[i] ?? true) || (visibleStates[i + 1] ?? true));
      }

      const { offsets, titles } = adjustAiYOffset(units, visibleByPoint, tickMode);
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
      React.useCallback(
        (s: Highcharts.Series) => s.type === "candlestick" || s.type === "line",
        [],
      ),
      handleAfterToggle,
    );

    React.useEffect(() => {
      initLegend();
    }, [initLegend, chartData.series.length]);

    // ✅ FIX: Options chỉ chứa config tĩnh cho lần mount đầu tiên
    const initialOptions = React.useMemo<Highcharts.Options>(
      () => ({
        chart: {
          animation: false,
          height,
        },
        rangeSelector,
        tooltip: {
          shared: true,
          formatter: buildAiTooltipFormatter(units),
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
              const piChart = piChartRef?.current?.chart;
              if (!piChart) return;
              syncToggleRef.current = true;
              piChart.xAxis[0].setExtremes(e.min, e.max);
            },
          },
        },
        yAxis: chartData.yAxis,
        series: chartData.series,
      }),
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [], // ✅ Chỉ tạo 1 lần khi mount
    );

    const options = useChartOptions(initialOptions);

    // ✅ FIX: Update chart thủ công khi data thay đổi, tránh destroy/rebuild
    const isFirstRender = React.useRef(true);
    React.useEffect(() => {
      if (isFirstRender.current) {
        isFirstRender.current = false;
        return;
      }
      const chart = chartRef.current?.chart;
      if (!chart) return;

      // Batch update: tắt redraw cho đến khi hoàn tất
      // Update yAxis
      chartData.yAxis.forEach((yAxisOpt, i) => {
        if (chart.yAxis[i]) {
          chart.yAxis[i].update(yAxisOpt, false);
        }
      });

      // Update series data (không destroy/recreate series)
      chartData.series.forEach((seriesOpt, i) => {
        const existingSeries = chart.series[i];
        if (existingSeries && "data" in seriesOpt) {
          existingSeries.setData((seriesOpt as any).data, false, false, false);
        }
      });

      // Update xAxis range
      if (range) {
        chart.xAxis[0]?.setExtremes(range.min, range.max, false);
      }

      // Update tooltip formatter
      chart.tooltip.update({
        formatter: buildAiTooltipFormatter(units),
      });

      // Redraw 1 lần duy nhất
      chart.redraw(false);

      // Re-init legend sau khi update
      initLegend();
    }, [chartData, range, units, chartRef, initLegend]);

    const buttons = RANGE_BUTTONS.time({
      twelveHours: "12h",
      oneDay: "1 day",
      oneWeek: "1 week",
    });

    const { activeKey, handleSelect } = useChartRangeSelector(chartRef, buttons, (key) =>
      setZoomKey(key),
    );

    return (
      <div className="relative w-full">
        <AChartRangeSelector buttons={buttons} activeKey={activeKey} onSelect={handleSelect} />
        <AChartLegend items={legendItems} onToggle={handleToggle} />
        <HighchartsReact
          ref={chartRef}
          highcharts={Highcharts}
          constructorType="stockChart"
          options={options}
          immutable // ✅ FIX: CRITICAL — tránh chart.update() tự động
        />
      </div>
    );
  },
);
