import Highcharts from "highcharts/highstock";

import { AXIS_OFFSET } from "./trend-chart.constants";

import type { TrendSeriesConfig } from "./trend-chart.types";

/**
 * Tạo cấu hình trục Y cho biểu đồ theo chế độ point hoặc unit
 * @param seriesData - Mảng cấu hình các series
 * @param yGroupMode - Chế độ nhóm trục Y ("point" hoặc "unit")
 * @param maxScale - Giá trị max thủ công (null = tự động)
 * @param minScale - Giá trị min thủ công (null = tự động)
 * @param hiddenSeries - Set chứa index các series bị ẩn
 * @returns Object chứa yAxes config và yAxisMapping
 */
const buildYAxes = (
  seriesData: TrendSeriesConfig[],
  yGroupMode: "point" | "unit",
  maxScale: number | null = null,
  minScale: number | null = null,
  hiddenSeries: Set<number> = new Set(),
): { yAxes: Highcharts.YAxisOptions[]; yAxisMapping: number[] } => {
  const halfIndex = Math.ceil(seriesData.length / 2);

  /** Pre-count visible axes per side để tính reverse offset */
  const countVisiblePerSide = (data: { hasData: boolean }[], hidden: Set<number>) => {
    let totalLeft = 0;
    let totalRight = 0;
    data.forEach((s, i) => {
      if (!(s.hasData && !hidden.has(i))) return;
      if (i >= halfIndex) totalRight++;
      else totalLeft++;
    });
    return { totalLeft, totalRight };
  };

  if (yGroupMode === "unit") {
    const unitToAxisIndex = new Map<string, number>();
    const yAxes: Highcharts.YAxisOptions[] = [];
    const yAxisMapping: number[] = [];

    // Pre-count cho reverse offset (unit mode cần đếm riêng vì gộp unit)
    let totalLeftVisible = 0;
    let totalRightVisible = 0;
    const visitedUnits = new Set<string>();
    seriesData.forEach((s, idx) => {
      if (visitedUnits.has(s.unit)) return;
      visitedUnits.add(s.unit);
      if (!(s.hasData && !hiddenSeries.has(idx))) return;
      if (idx >= halfIndex) totalRightVisible++;
      else totalLeftVisible++;
    });

    let leftCount = 0;
    let rightCount = 0;

    seriesData.forEach((s, seriesIdx) => {
      if (unitToAxisIndex.has(s.unit)) {
        yAxisMapping.push(unitToAxisIndex.get(s.unit) ?? 0);
        return;
      }
      const axisIdx = yAxes.length;
      unitToAxisIndex.set(s.unit, axisIdx);
      yAxisMapping.push(axisIdx);

      const isVisible = s.hasData && !hiddenSeries.has(seriesIdx);
      const isRight = seriesIdx >= halfIndex;
      let sideCount = 0;
      if (isVisible) {
        if (isRight) {
          sideCount = totalRightVisible - 1 - rightCount;
          rightCount++;
        } else {
          sideCount = totalLeftVisible - 1 - leftCount;
          leftCount++;
        }
      }

      const labelX = isRight ? 20 : -20;
      const titleX = isRight ? 30 : -30;

      yAxes.push({
        visible: isVisible,
        title: {
          text: isVisible ? "(" + s.unit + ")" : "",
          align: "low",
          textAlign: "center",
          rotation: 0,
          offset: 0,
          y: 22,
          x: titleX,
          style: { color: s.color, fontSize: "12px" },
        },
        labels: {
          align: isRight ? "left" : "right",
          x: labelX,
          style: { color: s.color, fontSize: "12px" },
          y: 4,
        },
        opposite: isRight,
        offset: sideCount * AXIS_OFFSET,
        max: maxScale,
        min: minScale,
        // floor: 0,
        tickAmount: 6,
        startOnTick: true,
        endOnTick: true,
        gridLineWidth: 0,
        gridLineDashStyle: "Solid",
        gridLineColor: "#e5e7eb",
        lineWidth: 0,
      });
    });

    // Gán gridline cho trục visible đầu tiên
    const firstVisibleIdx = yAxes.findIndex((a) => a.visible);
    if (firstVisibleIdx >= 0) yAxes[firstVisibleIdx].gridLineWidth = 1;

    return { yAxes, yAxisMapping };
  }

  // --- Point mode ---
  const { totalLeft, totalRight } = countVisiblePerSide(seriesData, hiddenSeries);
  let leftCount = 0;
  let rightCount = 0;
  const yAxes: Highcharts.YAxisOptions[] = seriesData.map((s, index) => {
    const isVisible = s.hasData && !hiddenSeries.has(index);
    const isRight = index >= halfIndex;
    let sideCount = 0;
    if (isVisible) {
      if (isRight) {
        sideCount = totalRight - 1 - rightCount;
        rightCount++;
      } else {
        sideCount = totalLeft - 1 - leftCount;
        leftCount++;
      }
    }

    /** Title/label x nằm cách axis line một khoảng cố định */
    const labelX = isRight ? 25 : -25;
    const titleX = isRight ? 30 : -30;

    return {
      visible: isVisible,
      title: {
        text: isVisible ? "(" + s.unit + ")" : "",
        align: "low",
        textAlign: "center",
        rotation: 0,
        offset: 0,
        y: 22,
        x: titleX,
        style: { color: s.color, fontSize: "12px" },
      },
      labels: {
        align: isRight ? "left" : "right",
        x: labelX,
        style: { color: s.color, fontSize: "12px" },
        y: 4,
      },
      opposite: isRight,
      offset: sideCount * AXIS_OFFSET,
      max: maxScale,
      min: minScale,
      // floor: 0,
      tickAmount: 6,
      startOnTick: true,
      endOnTick: true,
      gridLineWidth: 0,
      gridLineDashStyle: "Solid",
      gridLineColor: "#e5e7eb",
      lineWidth: 0,
    };
  });

  // Gán gridline cho trục visible đầu tiên
  const firstVisibleIdx = yAxes.findIndex((a) => a.visible);
  if (firstVisibleIdx >= 0) yAxes[firstVisibleIdx].gridLineWidth = 1;

  const yAxisMapping = seriesData.map((_, i) => i);
  return { yAxes, yAxisMapping };
};

/**
 * Tạo cấu hình Highcharts/Highstock hoàn chỉnh cho biểu đồ trend
 * @param seriesData - Mảng cấu hình các series
 * @param yGroupMode - Chế độ nhóm trục Y ("point" hoặc "unit")
 * @param maxScale - Giá trị max thủ công (null = tự động)
 * @param minScale - Giá trị min thủ công (null = tự động)
 * @param zoomMinutes - Số phút zoom hiện tại
 * @param xAxisZoomRange - Min/max cho trục X (null = manual zoom)
 * @param hiddenSeries - Set chứa index các series bị ẩn
 * @param dummySeries - Mảng dummy points kéo căng trục X
 * @param onNavigatorZoom - Callback khi user kéo navigator
 * @returns Highcharts.Options object
 */
export const getTrendChartOptions = (
  seriesData: TrendSeriesConfig[],
  yGroupMode: "point" | "unit",
  maxScale: number | null = null,
  minScale: number | null = null,
  zoomMinutes: number = 30,
  xAxisZoomRange: { min: number | undefined; max: number | undefined } | null = {
    min: undefined,
    max: undefined,
  },
  hiddenSeries: Set<number> = new Set(),
  dummySeries: [number, null][] = [],
  onNavigatorZoom?: (newMin: number, newMax: number, trigger: string | undefined) => void,
): Highcharts.Options => {
  // xAxisZoomRange = null means user is manually zooming, don't set min/max
  const shouldSetXExtremes = xAxisZoomRange !== null;
  // Tính minTickInterval và label format theo zoom level (declarative)
  const tickIntervalMap: Record<number, number> = {
    5: 30 * 1000,
    10: 60 * 1000,
    30: 5 * 60 * 1000,
  };
  const xMinTickInterval = zoomMinutes > 0 ? (tickIntervalMap[zoomMinutes] ?? 60_000) : 60_000;
  const xLabelFormat = zoomMinutes === 5 ? "{value:%H:%M:%S}" : "{value:%H:%M}";
  const { yAxes, yAxisMapping } = buildYAxes(
    seriesData,
    yGroupMode,
    maxScale,
    minScale,
    hiddenSeries,
  );

  const halfIdx = Math.ceil(seriesData.length / 2);
  const leftAxesCount = seriesData.filter(
    (_, i) => i < halfIdx && !hiddenSeries.has(i) && seriesData[i].hasData,
  ).length;
  const rightAxesCount = seriesData.filter(
    (_, i) => i >= halfIdx && !hiddenSeries.has(i) && seriesData[i].hasData,
  ).length;
  const marginLeft = Math.max(60, leftAxesCount * AXIS_OFFSET + 30);
  const marginRight = Math.max(60, rightAxesCount * AXIS_OFFSET + 30);

  const now = Date.now();
  const fallbackRange = (zoomMinutes || 30) * 60 * 1000;

  // /** Dùng khung Dummy Series nếu có, fallback về now */
  // const frameStart = dummySeries.length > 0 ? dummySeries[0][0] : now - fallbackRange;
  // const frameEnd = dummySeries.length > 0 ? dummySeries[1][0] : now;
  // /** Tạo data points Y=0 mỗi phút để tooltip hiển thị đúng cho series rỗng */
  // const emptyFallbackData: [number, number][] = [];
  // const MINUTE_MS = 60 * 1000;
  // for (let t = frameStart; t <= frameEnd; t += MINUTE_MS) {
  //   emptyFallbackData.push([t, 0]);
  // }

  const mainSeries: Highcharts.SeriesOptionsType[] = seriesData.map((s, i) => ({
    type: "spline" as const,
    name: s.name,
    data: s.data, // data: s.data.length > 0 ? s.data : emptyFallbackData,
    color: s.color,
    visible: s.hasData && !hiddenSeries.has(i),
    yAxis: yAxisMapping[i],
    marker: { enabled: false },
    connectNulls: false,
    lineWidth: 2,
  }));
  // const naSeries: Highcharts.SeriesOptionsType[] = seriesData
  //   .filter((s) => s.naData.length > 0)
  //   .map((s) => ({
  //     type: "flags" as const,
  //     name: `${s.name} N/A`,
  //     data: s.naData.map(([x]) => ({ x, title: "N/A" })),
  //     onSeries: s.name,
  //     shape: "squarepin" as const,
  //     color: s.color,
  //     fillColor: "rgba(255,255,255,0.9)",
  //     style: { color: "#ef4444", fontSize: "9px", fontWeight: "bold" },
  //     showInLegend: false,
  //     y: -20,
  //     stackDistance: 20,
  //   }));

  /** Dummy Series tàng hình để kéo căng trục X theo dataDateFrom/dataDateTo */
  const dummySeriesConfig: Highcharts.SeriesOptionsType[] =
    dummySeries.length > 0
      ? [
          {
            type: "spline" as const,
            name: "__dummy__",
            data: dummySeries,
            visible: false,
            showInLegend: false,
            enableMouseTracking: false,
            yAxis: 0,
          },
        ]
      : [];

  const series: Highcharts.SeriesOptionsType[] = [
    ...mainSeries,
    /* ...naSeries, */ ...dummySeriesConfig,
  ];

  // Check if any series has actual data points or Dummy Series frame
  const hasAnyData =
    seriesData.some((s) => s.data.length > 0 || s.naData.length > 0) || dummySeries.length > 0;

  /** Kiểm tra có series VISIBLE nào có data thực (không phải fallback Y=0) */
  const hasVisibleRealData = seriesData.some((s, i) => !hiddenSeries.has(i) && s.data.length > 0);

  return {
    chart: {
      type: "spline",
      height: 420,
      backgroundColor: "transparent",
      style: { fontFamily: "Noto Sans JP, sans-serif" },
      marginTop: 20,
      marginLeft,
      marginRight,
      animation: false,
      alignTicks: true,
      zooming: { mouseWheel: { enabled: true, type: "x" }, pinchType: "x" },
      panning: { enabled: true, type: "x" },
      panKey: undefined,
    },
    title: { text: undefined },
    credits: { enabled: false },
    xAxis: {
      type: "datetime",
      minTickInterval: xMinTickInterval,
      gridLineWidth: 0,
      lineColor: "#e5e7eb",
      tickColor: "#e5e7eb",
      ordinal: false,
      labels: {
        format: xLabelFormat,
        style: { color: "#475569", fontSize: "12px" },
      },
      events: {
        setExtremes(e: Highcharts.AxisSetExtremesEventObject) {
          /** Gọi onNavigatorZoom ngay khi đang kéo để update UI lập tức */
          if (e.trigger) {
            onNavigatorZoom?.(e.min, e.max, e.trigger);
          }
        },
        afterSetExtremes(e: Highcharts.AxisSetExtremesEventObject) {
          /** Chỉ xử lý khi có trigger (người dùng thao tác), bỏ qua programmatic updates (undefined) */
          if (e.trigger) {
            onNavigatorZoom?.(e.min, e.max, e.trigger);
          }
        },
      },
      minRange: 300000,
      dateTimeLabelFormats: {
        second: "%H:%M:%S",
        minute: "%H:%M",
      },
      ...(shouldSetXExtremes
        ? hasAnyData
          ? {
              min: xAxisZoomRange.min,
              max: xAxisZoomRange.max,
            }
          : {
              min: now - fallbackRange,
              max: now,
            }
        : {}),
    },
    yAxis: yAxes.map((axis, idx) => ({
      ...axis,
      ...(!hasAnyData
        ? {
            visible: true,
            min: -2,
            max: 2,
            tickPositions: [0],
            tickAmount: undefined,
            startOnTick: false,
            endOnTick: false,
            ...(idx > 0 ? { linkedTo: 0 } : {}),
          }
        : !hasVisibleRealData
          ? {
              min: -2,
              max: 2,
              tickPositions: [0],
              tickAmount: undefined,
              startOnTick: false,
              endOnTick: false,
            }
          : {}),
    })),
    plotOptions: {
      spline: {
        marker: { enabled: false },
        lineWidth: 2,
        connectNulls: false,
      },
      series: { animation: false, dataGrouping: { enabled: false } },
    },
    legend: { enabled: false },
    tooltip: {
      shared: true,
      useHTML: true,
      backgroundColor: "white",
      borderColor: "#e2e8f0",
      borderRadius: 8,
      shadow: true,
      formatter() {
        const points = this.points;
        if (!points || points.length === 0) return false;
        const time = Highcharts.dateFormat("%H:%M", this.x as number);
        let html = `<span style="font-size:12px;font-weight:bold;display:block;margin-bottom:6px">${time}</span>`;
        html += '<table style="border-spacing:4px 2px">';

        seriesData.forEach((s, i) => {
          if (hiddenSeries.has(i)) return;
          if (s.data.length === 0) return;
          const matchedPoint = points.find((p) => p.series.name === s.name);
          const value =
            matchedPoint && matchedPoint.y !== null && matchedPoint.y !== undefined
              ? String(matchedPoint.y)
              : "0";
          html += `<tr>
            <td><span style="color:${s.color};font-size:14px">●</span></td>
            <td style="padding-right:12px;color:#475569;font-size:12px">${s.name}</td>
            <td style="text-align:right;font-weight:500;font-size:12px">${value} ${s.unit || ""}</td>
          </tr>`;
        });

        html += "</table>";
        return html;
      },
    },
    rangeSelector: { enabled: false },
    navigator: {
      height: 20,
      margin: 6,
      series: {
        type: "areaspline",
        color: "transparent",
        fillColor: "transparent",
        lineWidth: 0,
      },
      xAxis: {
        labels: {
          formatter: function () {
            const value = this.value as number;
            return Highcharts.dateFormat("%H:%M", value);
          },
        },
      },
    },
    scrollbar: {
      enabled: true,
    },
    series,
  };
};
