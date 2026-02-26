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
  /** Trạng thái hiển thị từng điểm (từ React state ở page) */
  visiblePoints?: boolean[];
  /** Callback khi user bật/tắt điểm trong legend → truyền mảng trạng thái hiển thị */
  onVisiblePointsChange?: (visiblePoints: boolean[]) => void;
}

export const ODemandGraphChart = ({
  data,
  computedSums,
  visiblePoints,
  onPlotAreaChange,
  onVisiblePointsChange,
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
   * Helper: cập nhật data sum series trực tiếp qua Highcharts API.
   * Dùng khi React không tự cập nhật chart (do HighchartsReact không re-render series đã tồn tại).
   * @param chart - Highcharts chart instance
   * @param pointCount - số điểm đo (để phân biệt với sum series)
   * @param show - true = hiện data thật, false = xóa data (data: [])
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
   * Đồng bộ data sum series khi computedSums thay đổi do data bên ngoài (đổi cycle, load lại).
   * HighchartsReact KHÔNG tự cập nhật series data khi React re-render.
   */
  useEffect(() => {
    const chart = chartRef.current?.chart;
    if (!chart || !computedSums) return;

    const pointCount = data?.arrayPointName?.length ?? 0;
    // Kiểm tra có điểm nào đang visible không qua trạng thái thực của chart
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

            const pointCount = data?.arrayPointName?.length ?? 0;
            const clickedIndex = (this.options.legendIndex ?? 0) - 1;

            /**
             * Tính newVisiblePoints từ React state (visiblePoints prop) thay vì đọc s.visible từ Highcharts.
             * Lý do: HighchartsReact gọi chart.update() sau mỗi React re-render khiến
             * series visibility bị reset về true, dẫn đến s.visible luôn = true.
             */
            const currentVisible: boolean[] =
              visiblePoints && visiblePoints.length === pointCount
                ? [...visiblePoints]
                : Array(pointCount).fill(true);

            // Toggle điểm đang được click
            if (clickedIndex >= 0 && clickedIndex < pointCount) {
              currentVisible[clickedIndex] = !currentVisible[clickedIndex];
            }

            const newVisibleCount = currentVisible.filter(Boolean).length;

            // Ẩn/hiện biểu đồ khi không có điểm nào bật
            wrapper.classList.toggle("chart-content-hidden", newVisibleCount === 0);

            // Cập nhật sum series ngay lập tức qua Highcharts API
            updateSumSeries(chart, pointCount, newVisibleCount > 0);

            // Báo về page để cập nhật cards & status strip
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
