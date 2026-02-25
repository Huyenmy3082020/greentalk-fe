import Highcharts from "highcharts";
import HighchartsReact from "highcharts-react-official";
import { useCallback, useRef } from "react";
import { useTranslation } from "react-i18next";

import { getDemandGraphSeries } from "./demand-chart.helper";

import type { DemandComputedSums } from "./demand-helper";
import type { DemandGraphDuration, DemandTimeResponse } from "@/types/demand.types";

interface ODemandGraphChartProps {
  duration?: DemandGraphDuration;
  data?: DemandTimeResponse;
  computedSums?: DemandComputedSums;
  onPlotAreaChange?: (plotLeft: number, plotWidth: number) => void;
}

export const ODemandGraphChart = ({
  data,
  computedSums,
  onPlotAreaChange,
}: ODemandGraphChartProps) => {
  const { t } = useTranslation(["list", "demand-graph"]);
  const chartRef = useRef<HighchartsReact.RefObject>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const handleChartCallback = useCallback(
    (chart: Highcharts.Chart) => {
      if (onPlotAreaChange) {
        onPlotAreaChange(chart.plotLeft, chart.plotWidth);
      }
    },
    [onPlotAreaChange],
  );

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
    },
    tooltip: {
      shared: true,
      useHTML: true,
      formatter: function () {
        const points = this.points;
        if (!points || points.length === 0) return false;

        // Inline SVG markers — same rendering as Highcharts legend
        const svgIcon = (inner: string) =>
          `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 14 14" style="margin-right:6px;vertical-align:middle;">${inner}</svg>`;

        // Column legend = filled circle
        const columnIcon = (color: string) =>
          svgIcon(`<circle cx="7" cy="7" r="6" fill="${color}"/>`);

        // Line/spline legend = horizontal line + marker in center
        const lineIcon = (color: string, marker: string) => {
          // Horizontal line using rect (more reliable than <line> in HTML context)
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
          const value = Highcharts.numberFormat(point.y ?? 0, 3);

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
    plotOptions: {
      series: {
        events: {
          legendItemClick: function () {
            const chart = this.chart;
            const wrapper = wrapperRef.current;
            if (!wrapper) return;

            const willBeVisible = !this.visible;
            const pointCount = data?.arrayPointName?.length ?? 0;

            // Only count actual point columns (legendIndex 1..pointCount)
            let visiblePointCount = 0;
            for (const s of chart.series) {
              if (
                s.type !== "column" ||
                !s.options.legendIndex ||
                s.options.legendIndex > pointCount
              )
                continue;
              if (s === (this as unknown as Highcharts.Series)) {
                if (willBeVisible) visiblePointCount++;
              } else if (s.visible) {
                visiblePointCount++;
              }
            }

            wrapper.classList.toggle("chart-content-hidden", visiblePointCount === 0);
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
      // [MOCK] Để test alert levels, đổi thành: visiblePointCount: 1,
      visiblePointCount: data?.arrayPointName?.length ?? 0,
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
