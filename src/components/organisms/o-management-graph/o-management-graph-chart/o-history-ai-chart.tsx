import Highcharts from "highcharts/highstock";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

import {
  AI_CHART_HEIGHT,
  AI_Y_AXIS_OFFSET,
} from "../o-management-graph-history/o-management-graph-history.constant";
import {
  adjustHistoryYAxisOffset,
  getTooltipDateFormat,
  getXAxisLabelFormats,
  getZoomButtons,
} from "../o-management-graph-history/o-management-graph-history.helper";

import type { MGChartBuildOutput, MGPeriodType } from "@/types";
import type HighchartsReact from "highcharts-react-official";

import {
  AChartTooltip,
  AChartWrapper,
  getStockNavigatorOptions,
  getStockScrollbarOptions,
} from "@/components/atoms/a-chart";
import { cn } from "@/lib/utils";

type ManagementGraphHistoryAiChartProps = {
  chartRef: React.RefObject<HighchartsReact.RefObject | null>;
  data: MGChartBuildOutput["ai"];
  period: MGPeriodType;
  onSetExtremes: Highcharts.XAxisEventsOptions["setExtremes"];
  forceHorizontal?: boolean;
};

export const OGraphHistoryAiChart = ({
  chartRef,
  data,
  period,
  onSetExtremes,
  forceHorizontal = false,
}: ManagementGraphHistoryAiChartProps) => {
  const containerRef = React.useRef<HTMLDivElement>(null);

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

      const offsets = adjustHistoryYAxisOffset(data.units, yAxisView, false, AI_Y_AXIS_OFFSET);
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

      const nextMarginLeft = Math.max(120, maxLeftOffset + 72);
      const nextMarginRight = Math.max(120, maxRightOffset + 72);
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

      // Reflow instead of hard setSize so chart remains responsive to container resize.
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

  const aiOptions: Highcharts.Options = React.useMemo(
    () => ({
      title: { text: "" },
      chart: {
        animation: false,
        height: forceHorizontal ? undefined : AI_CHART_HEIGHT,
        // marginLeft: 120,
        // marginRight: 120,
        backgroundColor: "transparent",
        zooming: {
          mouseWheel: {
            enabled: false,
          },
        },
        events: {
          load: function load() {
            updateYAxisByVisibility(this);
          },
        },
      },
      navigator: getStockNavigatorOptions({}),
      scrollbar: getStockScrollbarOptions({}),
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
        formatter: function () {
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
            show: function show(this: Highcharts.Series) {
              const totalSeries = data.units.length * 2;
              if (this.index >= totalSeries) return;
              updateYAxisByVisibility(this.chart);
            },
            hide: function hide(this: Highcharts.Series) {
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
      rangeSelector: {
        enabled: false,
        buttonPosition: {
          align: "left",
          x: 0,
          y: 0,
        },

        verticalAlign: "top",

        floating: false,
        allButtonsActive: false,
        selected: 3,
        buttonTheme: {
          fill: "#fff",
          stroke: "#e2e8f0",
          "stroke-width": 1,
          r: 6,
          style: { color: "var(--color-foreground)", fontSize: "12px" },
          states: {
            hover: {
              fill: "var(--color-primary)",
              stroke: "#cbd5e1",
              style: { color: "var(--color-white)" },
            },
            select: {
              fill: "var(--color-primary)",
              stroke: "#ccc",
              style: { color: "var(--color-white)" },
            },
          },
          width: 57,
          height: 28,
        },
        inputEnabled: false,
        labelStyle: { color: "var(--color-foreground)", fontSize: "12px" },
        buttons: getZoomButtons(),
      },
    }),
    [data, forceHorizontal, period, tooltipUnit, updateYAxisByVisibility, onSetExtremes],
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
            style: { height: AI_CHART_HEIGHT, minHeight: AI_CHART_HEIGHT },
          }}
        />
      </div>
    </div>
  );
};
