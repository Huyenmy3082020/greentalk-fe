import Highcharts from "highcharts/highstock";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

import {
  REALTIME_CHART_MARGIN_OFFSET_BUFFER,
  REALTIME_CHART_NAVIGATOR_HEIGHT,
  REALTIME_CHART_SCROLLBAR_HEIGHT,
  REALTIME_PI_CHART_HEIGHT,
  REALTIME_PI_CHART_HEIGHT_WITH_AI,
  REALTIME_PI_CHART_MIN_HEIGHT,
  REALTIME_PI_CHART_SPACING_TOP,
  REALTIME_PI_MIN_MARGIN_LEFT,
  REALTIME_PI_MIN_MARGIN_RIGHT,
  Y_AXIS_OFFSET_ADD_PI,
} from "./o-management-graph-realtime.constants";
import {
  getTooltipDateFormat,
  getXAxisLabelFormats,
  adjustYOffset,
} from "./o-management-graph-realtime.helper";

import type { MGChartBuildOutput, MGPeriodType } from "@/types";
import type HighchartsReact from "highcharts-react-official";

import {
  AChartTooltip,
  AChartWrapper,
  getStockNavigatorOptions,
  getStockScrollbarOptions,
} from "@/components/atoms/a-chart";
import { cn } from "@/lib/utils";

type ManagementGraphRealtimePiChartProps = {
  chartRef: React.RefObject<HighchartsReact.RefObject | null>;
  data: MGChartBuildOutput["pi"];
  period: MGPeriodType;
  hasAi: boolean;
  onSetExtremes: Highcharts.XAxisEventsOptions["setExtremes"];
  forceHorizontal?: boolean;
};

export const OManagementRealTimePiChart = ({
  chartRef,
  data,
  period,
  hasAi,
  onSetExtremes,
  forceHorizontal = false,
}: ManagementGraphRealtimePiChartProps) => {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const chartHeight = hasAi ? REALTIME_PI_CHART_HEIGHT_WITH_AI : REALTIME_PI_CHART_HEIGHT;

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
        yAxisView.push(Boolean(chart.series[i]?.visible));
      }

      const offsets = adjustYOffset(data.units, yAxisView, true, Y_AXIS_OFFSET_ADD_PI);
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
        REALTIME_PI_MIN_MARGIN_LEFT,
        maxLeftOffset + REALTIME_CHART_MARGIN_OFFSET_BUFFER,
      );
      const nextMarginRight = Math.max(
        REALTIME_PI_MIN_MARGIN_RIGHT,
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
    [data.units],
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

  const piOptions: Highcharts.Options = React.useMemo(
    () => ({
      title: { text: "" },
      chart: {
        animation: false,
        spacingTop: REALTIME_PI_CHART_SPACING_TOP,
        height: forceHorizontal ? undefined : chartHeight,
        marginLeft: REALTIME_PI_MIN_MARGIN_LEFT,
        marginRight: REALTIME_PI_MIN_MARGIN_RIGHT,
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
      credits: { enabled: false },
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
        column: {
          borderRadius: 0,
          borderWidth: 0,
          pointPadding: 0.08,
        },
        series: {
          events: {
            show: function (this) {
              const totalSeries = data.units.length;
              if (this.index >= totalSeries) return;
              updateYAxisByVisibility(this.chart);
            },
            hide: function (this) {
              const totalSeries = data.units.length;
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
          options={piOptions}
          chartRef={chartRef}
          constructorType="stockChart"
          immutable
          containerProps={{
            style: { height: chartHeight, minHeight: REALTIME_PI_CHART_MIN_HEIGHT },
          }}
        />
      </div>
    </div>
  );
};
