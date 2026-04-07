import Highcharts from "highcharts";
import HighchartsReact from "highcharts-react-official";
import { useCallback, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";

import { getDemandGraphSeries } from "./demand-chart.helper";

import type { DemandComputedSums } from "./demand-helper";
import type { DemandGraphDuration, DemandTimeResponse } from "@/types/demand.types";

interface ODemandGraphChartProps {
  duration?: DemandGraphDuration;
  data?: DemandTimeResponse;
  computedSums?: DemandComputedSums;
  onPlotAreaChange?: (plotLeft: number, plotWidth: number) => void;
  /** Visibility state for each measurement point (from React state in page) */
  visiblePoints?: boolean[];
  /** Callback when user toggles a point in the legend */
  onVisiblePointsChange?: (visiblePoints: boolean[]) => void;
  /** Visibility state for each alert line (4 levels) */
  visibleAlertLines?: boolean[];
  /** Callback when user toggles an alert line in the legend */
  onVisibleAlertLinesChange?: (visibleAlertLines: boolean[]) => void;
}

export const ODemandGraphChart = ({
  data,
  computedSums,
  visiblePoints,
  onPlotAreaChange,
  onVisiblePointsChange,
  visibleAlertLines,
  onVisibleAlertLinesChange,
}: ODemandGraphChartProps) => {
  const { t } = useTranslation(["list", "demand-graph"]);
  const chartRef = useRef<HighchartsReact.RefObject>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  /** Track last reported values to skip redundant setState calls */
  const lastPlotLeft = useRef<number | null>(null);
  const lastPlotWidth = useRef<number | null>(null);

  const handleChartCallback = useCallback(
    (chart: Highcharts.Chart) => {
      if (onPlotAreaChange) {
        onPlotAreaChange(chart.plotLeft, chart.plotWidth);
      }
    },
    [onPlotAreaChange],
  );

  /**
   * Update sum series data directly via the Highcharts API.
   * Used when React does not re-render existing series (HighchartsReact limitation).
   * @param chart - Highcharts chart instance
   * @param pointCount - Number of measurement points (to distinguish from sum series)
   * @param show - true = show real data, false = clear data (data: [])
   */
  const updateSumSeries = useCallback(
    (chart: Highcharts.Chart, pointCount: number, show: boolean) => {
      if (!computedSums) return;

      const sumDataMap: Record<number, number[]> = {
        [pointCount + 1]: computedSums.aryDemandAnticipationSum,
        [pointCount + 2]: computedSums.aryDemandDesiredSum,
        [pointCount + 3]: computedSums.aryDemandAiValueSum,
        [pointCount + 4]: computedSums.aryAlertLv1ValueSum,
        [pointCount + 5]: computedSums.aryAlertLv2ValueSum,
        [pointCount + 6]: computedSums.aryAlertLv3ValueSum,
        [pointCount + 7]: computedSums.aryAlertLv4ValueSum,
      };

      for (const s of chart.series) {
        const li = s.options.legendIndex;
        if (!li || li <= pointCount) continue;
        s.setData(show ? (sumDataMap[li] ?? []).map((v) => v ?? 0) : [], false);
      }

      chart.redraw();
    },
    [computedSums],
  );

  /**
   * Sync sum series data when computedSums changes due to external data (cycle change, reload).
   * HighchartsReact does NOT auto-update series data on React re-render.
   */
  useEffect(() => {
    const chart = chartRef.current?.chart;
    if (!chart || !computedSums) return;

    const pointCount = data?.arrayPointName?.length ?? 0;
    // Check if any measurement point is currently visible via chart state
    const hasVisiblePoints = chart.series.some(
      (s) =>
        s.type === "column" &&
        s.options.legendIndex !== undefined &&
        s.options.legendIndex >= 1 &&
        s.options.legendIndex <= pointCount &&
        s.visible,
    );

    updateSumSeries(chart, pointCount, hasVisiblePoints);
  }, [computedSums, data?.arrayPointName?.length, updateSumSeries]);

  /**
   * Use ResizeObserver to sync plotLeft/plotWidth when the chart container resizes.
   * Debounced by 200ms to allow Highcharts internal reflow to complete first,
   * avoiding stale dimension values when switching screens or resizing.
   */
  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper || !onPlotAreaChange) return;

    let timerId: ReturnType<typeof setTimeout>;

    const observer = new ResizeObserver(() => {
      clearTimeout(timerId);
      // Wait for Highcharts to finish its own debounced reflow (~150ms internally)
      timerId = setTimeout(() => {
        const chart = chartRef.current?.chart;
        if (!chart) return;
        const { plotLeft, plotWidth } = chart;
        if (plotLeft !== lastPlotLeft.current || plotWidth !== lastPlotWidth.current) {
          lastPlotLeft.current = plotLeft;
          lastPlotWidth.current = plotWidth;
          onPlotAreaChange(plotLeft, plotWidth);
        }
      }, 200);
    });

    observer.observe(wrapper);
    return () => {
      observer.disconnect();
      clearTimeout(timerId);
    };
  }, [onPlotAreaChange]);

  const options: Highcharts.Options = {
    chart: {
      type: "column",
      height: 420,
      backgroundColor: "transparent",
      style: {
        fontFamily: "Noto Sans JP, sans-serif",
      },
    },
    title: {
      text: undefined,
    },
    credits: {
      enabled: false,
    },
    xAxis: {
      categories: data?.arrayDemandHHMM,
      tickInterval: 5,
      crosshair: true,
      gridLineWidth: 0,
      lineColor: "var(--border)",
      tickColor: "var(--border)",
      labels: {
        style: {
          fontSize: "12px",
          color: "var(--muted-foreground)",
        },
      },
    },
    yAxis: {
      title: {
        text: undefined,
      },
      labels: {
        formatter: function () {
          const val = Number(this.value);
          return val >= 1000 ? `${val / 1000}k` : String(val);
        },
        style: {
          fontSize: "12px",
          color: "var(--muted-foreground)",
        },
      },
      gridLineColor: "var(--muted)",
      min: 0,
      maxPadding: 0.01,
    },
    tooltip: {
      shared: true,
      useHTML: true,
      backgroundColor: "white",
      borderColor: "#e2e8f0",
      borderRadius: 8,
      shadow: true,
      formatter: function () {
        const points = this.points;
        if (!points || points.length === 0) return false;

        const svgIcon = (inner: string) =>
          `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 14 14" style="margin-right:6px;vertical-align:middle;">${inner}</svg>`;

        const columnIcon = (color: string) =>
          svgIcon(`<circle cx="7" cy="7" r="6" fill="${color}"/>`);

        const lineIcon = (color: string, marker: string) => {
          const line = `<rect x="0" y="6" width="14" height="2" fill="${color}"></rect>`;
          const markerSvg: Record<string, string> = {
            circle: `<circle cx="7" cy="7" r="3" fill="${color}"></circle>`,
            diamond: `<path d="M 7 3 L 11 7 L 7 11 L 3 7 Z" fill="${color}"></path>`,
            square: `<rect x="4" y="4" width="6" height="6" fill="${color}"></rect>`,
            triangle: `<path d="M 7 3 L 11 11 L 3 11 Z" fill="${color}"></path>`,
            "triangle-down": `<path d="M 3 3 L 11 3 L 7 11 Z" fill="${color}"></path>`,
          };
          return svgIcon(line + (markerSvg[marker] || markerSvg.circle));
        };

        let html = `<div style="font-size:12px;padding:4px 0;">`;
        html += `<div style="margin-bottom:6px;font-weight:600;">${points[0].key}</div>`;

        for (const point of points) {
          const seriesType = point.series.type;
          const color = point.series.color as string;
          const name = point.series.name;
          const value = Highcharts.numberFormat(point.y ?? 0, 4);

          let icon: string;
          if (seriesType === "column") {
            icon = columnIcon(color);
          } else {
            const markerSymbol =
              (point.series.options as Highcharts.SeriesSplineOptions)?.marker?.symbol ?? "circle";
            icon = lineIcon(color, markerSymbol);
          }

          html += `<div style="display:flex;justify-content:space-between;gap:16px;align-items:center;padding:2px 0;">`;
          html += `<span style="display:flex;align-items:center;">${icon}${name}</span>`;
          html += `<span style="font-weight:600;">${value}${data?.arrayPointUnitBase?.[0]}</span>`;
          html += `</div>`;
        }

        html += `</div>`;
        return html;
      },
    },
    legend: {
      enabled: true,
      align: "right",
      verticalAlign: "top",
      layout: "horizontal",
      width: "50%",
      itemStyle: {
        fontSize: "12px",
        color: "var(--foreground)",
        fontWeight: "normal",
      },
      symbolRadius: 6,
      symbolWidth: 14,
      symbolHeight: 14,
      symbolPadding: 8,
      itemDistance: 20,
    },
    responsive: {
      rules: [
        {
          condition: { maxWidth: 1024 },
          chartOptions: {
            legend: {
              align: "left",
              width: "100%",
            },
          },
        },
      ],
    },
    plotOptions: {
      series: {
        events: {
          legendItemClick: function () {
            const chart = this.chart;
            const wrapper = wrapperRef.current;
            if (!wrapper) return;

            const pointCount = data?.arrayPointName?.length ?? 0;
            const legendIdx = this.options.legendIndex ?? 0;
            const clickedIndex = legendIdx - 1;

            // Alert line series: legendIndex = pointCount + 4..7 → alertIndex = 0..3
            const alertStartLegendIdx = pointCount + 4;
            const alertEndLegendIdx = pointCount + 7;
            if (legendIdx >= alertStartLegendIdx && legendIdx <= alertEndLegendIdx) {
              const alertIndex = legendIdx - alertStartLegendIdx;
              const currentAlerts = visibleAlertLines
                ? [...visibleAlertLines]
                : [true, true, true, true];
              currentAlerts[alertIndex] = !currentAlerts[alertIndex];
              onVisibleAlertLinesChange?.(currentAlerts);
              return false;
            }

            // Sum series (predictedDemand, targetDemand, instantValue): prevent toggle
            if (clickedIndex < 0 || clickedIndex >= pointCount) {
              return false;
            }

            /**
             * Compute newVisiblePoints from React state (visiblePoints prop) instead of reading
             * s.visible from Highcharts. Reason: HighchartsReact calls chart.update() after each
             * React re-render, resetting series visibility to true.
             */
            const currentVisible: boolean[] =
              visiblePoints && visiblePoints.length === pointCount
                ? [...visiblePoints]
                : Array(pointCount).fill(true);

            // Toggle the clicked point
            currentVisible[clickedIndex] = !currentVisible[clickedIndex];

            const newVisibleCount = currentVisible.filter(Boolean).length;

            // Hide/show chart content when no points are enabled
            wrapper.classList.toggle("chart-content-hidden", newVisibleCount === 0);

            // Update sum series immediately via Highcharts API
            updateSumSeries(chart, pointCount, newVisibleCount > 0);

            const oldVisibleCount = visiblePoints?.filter(Boolean).length ?? pointCount;

            // When all points are turned off, auto-hide all alert lines
            if (newVisibleCount === 0) {
              onVisibleAlertLinesChange?.([false, false, false, false]);
            }

            // When transitioning from 0 → >0 visible points, restore all alert lines
            if (oldVisibleCount === 0 && newVisibleCount > 0) {
              onVisibleAlertLinesChange?.([true, true, true, true]);
            }

            // Notify page to update cards & status strip
            onVisiblePointsChange?.(currentVisible);
          },
        },
      },
      column: {
        stacking: "normal",
        borderWidth: 0,
        pointPadding: 0.1,
        groupPadding: 0.15,
        maxPointWidth: 16,
      },
      spline: {
        marker: {
          enabled: true,
          radius: 5,
        },
        lineWidth: 2,
      },
      line: {
        marker: {
          enabled: true,
          radius: 4,
        },
        lineWidth: 2,
      },
    },
    series: getDemandGraphSeries({
      t,
      data,
      computedSums,
      visiblePoints,
      visiblePointCount: data?.arrayPointName?.length ?? 0,
      visibleAlertLines,
    }),
  };

  return (
    <div className="w-full" ref={wrapperRef}>
      <style>{`
        .chart-content-hidden .highcharts-plot-background,
        .chart-content-hidden .highcharts-plot-border,
        .chart-content-hidden .highcharts-grid,
        .chart-content-hidden .highcharts-axis,
        .chart-content-hidden .highcharts-axis-labels,
        .chart-content-hidden .highcharts-series-group,
        .chart-content-hidden .highcharts-crosshair,
        .chart-content-hidden .highcharts-tooltip {
          visibility: hidden !important;
        }
      `}</style>
      <HighchartsReact
        highcharts={Highcharts}
        options={options}
        ref={chartRef}
        callback={handleChartCallback}
      />
    </div>
  );
};
