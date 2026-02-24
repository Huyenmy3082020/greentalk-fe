import Highcharts from "highcharts/highstock";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

import {
  REALTIME_AI_CHART_HEIGHT,
  REALTIME_AI_CHART_HEIGHT_WITH_PI,
  REALTIME_AI_CHART_MIN_HEIGHT,
  REALTIME_AI_MIN_MARGIN,
  REALTIME_CHART_MARGIN_OFFSET_BUFFER,
  REALTIME_CHART_NAVIGATOR_HEIGHT,
  REALTIME_CHART_SCROLLBAR_HEIGHT,
  Y_AXIS_OFFSET_ADD_AI,
} from "./o-management-graph-realtime.constants";
import {
  getTooltipDateFormat,
  getXAxisLabelFormats,
  adjustYOffset,
} from "./o-management-graph-realtime.helper";

import type { MGChartBuildOutput, MGPeriodType, MGRealTimeTickModeType } from "@/types";
import type HighchartsReact from "highcharts-react-official";

import {
  AChartTooltip,
  AChartWrapper,
  getStockNavigatorOptions,
  getStockScrollbarOptions,
} from "@/components/atoms/a-chart";
import { cn } from "@/lib/utils";

type ManagementGraphAiChartProps = {
  chartRef: React.RefObject<HighchartsReact.RefObject | null>;
  data: MGChartBuildOutput["ai"];
  period: MGPeriodType;
  hasPi: boolean;
  tickMode: MGRealTimeTickModeType;
  onSetExtremes: Highcharts.XAxisEventsOptions["setExtremes"];
  forceHorizontal?: boolean;
};

export const OManagementRealtimeAiChart = ({
  chartRef,
  data,
  period,
  hasPi,
  tickMode,
  onSetExtremes,
  forceHorizontal = false,
}: ManagementGraphAiChartProps) => {
  const containerRef = React.useRef<HTMLDivElement>(null);

  const chartHeight = hasPi ? REALTIME_AI_CHART_HEIGHT_WITH_PI : REALTIME_AI_CHART_HEIGHT;

  const tooltipUnit = React.useMemo(() => {
    const uniqueUnits = Array.from(new Set(data.units.filter(Boolean)));
    return uniqueUnits.length === 1 ? uniqueUnits[0] : "";
  }, [data.units]);

  const updateYAxisByVisibility = React.useCallback(
    (chart: Highcharts.Chart) => {
      const totalUnits = data.units.length;
      if (totalUnits === 0) return;

      const yAxisView: boolean[] = [];
      for (let i = 0; i < totalUnits; i++) {
        const candlestickIndex = i * 2;
        const lineIndex = candlestickIndex + 1;
        const isVisible =
          Boolean(chart.series[candlestickIndex]?.visible) ||
          Boolean(chart.series[lineIndex]?.visible);
        yAxisView.push(isVisible);
      }

      const offsets = adjustYOffset(
        data.units,
        yAxisView,
        tickMode === "unit",
        Y_AXIS_OFFSET_ADD_AI,
      );
      let maxLeftOffset = 0;
      let maxRightOffset = 0;

      for (let i = 0; i < offsets.length; i++) {
        const unitName = offsets[i] === 0 ? "" : `(${data.units[i]})`;
        const isOpposite = Boolean(chart.yAxis[i]?.options?.opposite);

        if (offsets[i] > 0) {
          if (isOpposite) {
            maxRightOffset = Math.max(maxRightOffset, offsets[i]);
          } else {
            maxLeftOffset = Math.max(maxLeftOffset, offsets[i]);
          }
        }

        chart.yAxis[i]?.update(
          {
            offset: offsets[i],
            title: {
              text: unitName,
            },
          },
          false,
        );
      }

      const nextMarginLeft = Math.max(
        REALTIME_AI_MIN_MARGIN,
        maxLeftOffset + REALTIME_CHART_MARGIN_OFFSET_BUFFER,
      );
      const nextMarginRight = Math.max(
        REALTIME_AI_MIN_MARGIN,
        maxRightOffset + REALTIME_CHART_MARGIN_OFFSET_BUFFER,
      );
      const currentMarginLeft = chart.options.chart?.marginLeft;
      const currentMarginRight = chart.options.chart?.marginRight;

      if (currentMarginLeft !== nextMarginLeft || currentMarginRight !== nextMarginRight) {
        chart.update(
          {
            chart: {
              marginLeft: nextMarginLeft,
              marginRight: nextMarginRight,
            },
          },
          false,
          false,
          false,
        );
      }

      chart.reflow();
      chart.redraw();
    },
    [data.units, tickMode],
  );

  React.useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof ResizeObserver === "undefined") return;

    const observer = new ResizeObserver(() => {
      chartRef.current?.chart?.reflow();
    });

    observer.observe(container);
    return () => observer.disconnect();
  }, [chartRef, forceHorizontal]);

  const aiOptions: Highcharts.Options = React.useMemo(
    () => ({
      title: { text: "" },
      chart: {
        animation: false,
        height: forceHorizontal ? undefined : chartHeight,
        backgroundColor: "transparent",
        zooming: {
          mouseWheel: {
            enabled: false,
          },
        },
        events: {
          load: function () {
            updateYAxisByVisibility(this);
          },
        },
      },
      navigator: getStockNavigatorOptions({
        height: REALTIME_CHART_NAVIGATOR_HEIGHT,
      }),
      scrollbar: getStockScrollbarOptions({
        height: REALTIME_CHART_SCROLLBAR_HEIGHT,
      }),
      legend: {
        enabled: true,
      },
      tooltip: {
        enabled: true,
        shared: true,
        useHTML: true,
        backgroundColor: "transparent",
        borderWidth: 0,
        shadow: false,
        animation: false,
        formatter: function formatter() {
          const timestamp = Number(this.x ?? this.points?.[0]?.x ?? Date.now());
          const title = Highcharts.dateFormat(getTooltipDateFormat(period), timestamp);
          const items =
            this.points?.map((point) => ({
              name: point.series.name,
              value: Number(point.y ?? 0),
              color:
                typeof point.color === "string"
                  ? point.color
                  : String(point.series.color ?? "var(--color-slate-500)"),
            })) ?? [];

          return renderToStaticMarkup(
            <AChartTooltip title={title} items={items} unit={tooltipUnit} />,
          );
        },
      },
      xAxis: {
        type: "datetime",
        dateTimeLabelFormats: getXAxisLabelFormats(period),
        events: {
          setExtremes: onSetExtremes,
        },
      },
      yAxis: data.yAxis,
      plotOptions: {
        candlestick: {
          lineColor: "var(--color-blue-400)",
          upLineColor: "var(--color-blue-400)",
          color: "var(--color-blue-200)",
          upColor: "var(--color-blue-200)",
        },
        line: {
          lineWidth: 2,
          marker: {
            symbol: "circle",
            radius: 3,
            enabled: true,
            fillColor: "var(--color-white)",
          },
        },
        series: {
          events: {
            show: function (this: Highcharts.Series) {
              const totalSeries = data.units.length * 2;
              if (this.index >= totalSeries) return;
              updateYAxisByVisibility(this.chart);
            },
            hide: function (this: Highcharts.Series) {
              const totalSeries = data.units.length * 2;
              if (this.index >= totalSeries) return;
              updateYAxisByVisibility(this.chart);
            },
          },
          dataGrouping: {
            enabled: false,
          },
          animation: false,
        },
      },
      series: data.series,
    }),
    [
      chartHeight,
      data,
      forceHorizontal,
      onSetExtremes,
      period,
      tooltipUnit,
      updateYAxisByVisibility,
    ],
  );

  return (
    <div
      className={cn("h-full", forceHorizontal && "relative h-[100vh] w-full overflow-hidden")}
      ref={containerRef}
    >
      <div
        className={cn(
          forceHorizontal &&
            "absolute left-1/2 top-1/2 h-[calc(100vw-96px)] w-[100vh] -translate-x-1/2 -translate-y-1/2 origin-center rotate-90 overflow-auto",
        )}
      >
        <AChartWrapper
          highcharts={Highcharts}
          options={aiOptions}
          chartRef={chartRef}
          constructorType="stockChart"
          immutable
          containerProps={{
            style: { height: chartHeight, minHeight: REALTIME_AI_CHART_MIN_HEIGHT },
          }}
        />
      </div>
    </div>
  );
};
