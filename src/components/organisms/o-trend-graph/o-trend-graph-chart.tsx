import { zodResolver } from "@hookform/resolvers/zod";
import Highcharts from "highcharts/highstock";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { z } from "zod";
import { useShallow } from "zustand/shallow";

// import type HighchartsReact from "highcharts-react-official";

import { AChartWrapper } from "@/components/atoms/a-chart";
import { AField, AFieldError } from "@/components/atoms/a-field";
import { AInput } from "@/components/atoms/a-input/a-input";
import { ASelect } from "@/components/atoms/a-select/a-select";
import { useTrendGraphStore } from "@/stores";

export interface TrendSeriesConfig {
  name: string;
  data: [number, number | null][];
  color: string;
  unit: string;
  hasData: boolean;
  naData: [number, null][];
}

interface OTrendGraphChartProps {
  seriesData: TrendSeriesConfig[];
  /** Thời gian bắt đầu khung trục X từ API */
  dataDateFrom?: string | null;
  /** Thời gian kết thúc khung trục X từ API */
  dataDateTo?: string | null;

  yGroupMode?: "point" | "unit";
  onYGroupModeChange?: (mode: "point" | "unit") => void;
}

const AXIS_OFFSET = 50;

/**
 * Tạo cấu hình trục Y cho biểu đồ theo chế độ point hoặc unit
 * @param seriesData - Mảng cấu hình các series
 * @param yGroupMode - Chế độ nhóm trục Y ("point" hoặc "unit")
 * @param maxScale - Giá trị max thủ công (null = tự động)
 * @param minScale - Giá trị min thủ công (null = tự động)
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
  if (yGroupMode === "unit") {
    const unitToAxisIndex = new Map<string, number>();
    const yAxes: Highcharts.YAxisOptions[] = [];
    const yAxisMapping: number[] = [];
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
      const sideCount = isVisible ? (isRight ? rightCount++ : leftCount++) : 0;

      const labelX = isRight ? 20 : -20;
      const titleX = isRight ? 25 : -25;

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

  let leftCount = 0;
  let rightCount = 0;
  const yAxes: Highcharts.YAxisOptions[] = seriesData.map((s, index) => {
    const isVisible = s.hasData && !hiddenSeries.has(index);
    const isRight = index >= halfIndex;
    const sideCount = isVisible ? (isRight ? rightCount++ : leftCount++) : 0;

    /** Title/label x nằm cách axis line một khoảng cố định */
    const labelX = isRight ? 20 : -20;
    const titleX = isRight ? 25 : -25;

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
 * @returns Highcharts.Options object
 */
const getTrendChartOptions = (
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
  onNavigatorZoom?: (newMin: number, newMax: number) => void,
): Highcharts.Options => {
  // xAxisZoomRange = null means user is manually zooming, don't set min/max
  const shouldSetXExtremes = xAxisZoomRange !== null;
  // Tính minTickInterval và label format theo zoom level (declarative)
  // để tránh phải gọi xAxis.update() imperative (gây progressive shrinking)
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
  const marginLeft = Math.max(40, leftAxesCount * AXIS_OFFSET + 10);
  const marginRight = Math.max(40, rightAxesCount * AXIS_OFFSET + 10);

  // When points are selected but data arrays are empty, draw flat Y=0 lines
  const now = Date.now();
  const fallbackRange = (zoomMinutes || 30) * 60 * 1000;
  /** Dùng khung Dummy Series nếu có, fallback về now */
  const frameStart = dummySeries.length > 0 ? dummySeries[0][0] : now - fallbackRange;
  const frameEnd = dummySeries.length > 0 ? dummySeries[1][0] : now;
  /** Tạo data points Y=0 mỗi phút để tooltip hiển thị đúng cho series rỗng */
  const emptyFallbackData: [number, number][] = [];
  const MINUTE_MS = 60 * 1000;
  for (let t = frameStart; t <= frameEnd; t += MINUTE_MS) {
    emptyFallbackData.push([t, 0]);
  }

  const mainSeries: Highcharts.SeriesOptionsType[] = seriesData.map((s, i) => ({
    type: "spline" as const,
    name: s.name,
    data: s.data.length > 0 ? s.data : emptyFallbackData,
    color: s.color,
    visible: s.hasData && !hiddenSeries.has(i),
    yAxis: yAxisMapping[i],
    marker: { enabled: false },
    connectNulls: false,
    lineWidth: 2,
  }));

  const naSeries: Highcharts.SeriesOptionsType[] = seriesData
    .filter((s) => s.naData.length > 0)
    .map((s) => ({
      type: "flags" as const,
      name: `${s.name} N/A`,
      data: s.naData.map(([x]) => ({ x, title: "N/A" })),
      onSeries: s.name,
      shape: "squarepin" as const,
      color: s.color,
      fillColor: "rgba(255,255,255,0.9)",
      style: { color: "#ef4444", fontSize: "9px", fontWeight: "bold" },
      showInLegend: false,
      y: -20,
      stackDistance: 20,
    }));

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

  const series: Highcharts.SeriesOptionsType[] = [...mainSeries, ...naSeries, ...dummySeriesConfig];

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
      zooming: { mouseWheel: { enabled: false } },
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
        points.forEach((p) => {
          if (p.series.name.endsWith("N/A") || p.series.name === "__dummy__") return;
          const matchedSeries = seriesData.find((s) => s.name === p.series.name);
          const unit = matchedSeries?.unit ?? "";
          const value = p.y !== null && p.y !== undefined ? String(p.y) : "N/A";
          html += `<tr>
            <td><span style="color:${p.series.color};font-size:14px">●</span></td>
            <td style="padding-right:12px;color:#475569;font-size:12px">${p.series.name}</td>
            <td style="text-align:right;font-weight:500;font-size:12px">${value} ${unit}</td>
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
        events: {
          afterSetExtremes(e: Highcharts.AxisSetExtremesEventObject) {
            onNavigatorZoom?.(e.min, e.max);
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

const ZOOM_OPTIONS = [
  { value: 5, label: "5" },
  { value: 10, label: "10" },
  { value: 30, label: "30" },
  { value: 0, label: "ALL" },
] as const;

/**
 * Kiểm tra chuỗi có phải số hợp lệ không
 * @param val - Chuỗi cần kiểm tra
 * @returns true nếu chuỗi là số hợp lệ
 */
const isValidNumber = (val: string): boolean => /^-?\d+(\.\d+)?$/.test(val.trim());

/** Debounce timer cho navigator zoom detection (module-level) */
let zoomDebounceTimer: ReturnType<typeof setTimeout> | null = null;

export const OTrendGraphChart = ({
  seriesData,
  dataDateFrom,
  dataDateTo,
  yGroupMode = "point",
  onYGroupModeChange,
}: OTrendGraphChartProps) => {
  const { t } = useTranslation("trend-graph");
  const [hiddenSeries, setHiddenSeries] = useState<Set<number>>(new Set());

  const {
    scaleMode,
    maxValue,
    minValue,
    zoomKey: activeZoom,
    setScaleMode,
    setMaxValue,
    setMinValue,
    setZoomKey: setActiveZoom,
  } = useTrendGraphStore(
    useShallow((state) => ({
      scaleMode: state.scaleMode,
      maxValue: state.maxValue,
      minValue: state.minValue,
      zoomKey: state.zoomKey,
      setScaleMode: state.setScaleMode,
      setMaxValue: state.setMaxValue,
      setMinValue: state.setMinValue,
      setZoomKey: state.setZoomKey,
    })),
  );

  const isManual = scaleMode === "manual";
  const maxScale = isManual && isValidNumber(maxValue) ? Number(maxValue) : null;
  const minScale = isManual && isValidNumber(minValue) ? Number(minValue) : null;

  /**
   * Debounced scale values to pass into chart options.
   * Avoids full chart re-render on every keystroke while user types Max/Min.
   */
  const [debouncedMaxScale, setDebouncedMaxScale] = useState<number | null>(maxScale);
  const [debouncedMinScale, setDebouncedMinScale] = useState<number | null>(minScale);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedMaxScale(maxScale);
      setDebouncedMinScale(minScale);
    }, 300);
    return () => clearTimeout(timer);
  }, [maxScale, minScale]);

  const scaleOptions = [
    { value: "auto", label: t("auto") },
    { value: "manual", label: t("manual") },
  ];
  const graduationOptions = [
    { value: "byPoint", label: t("byPoint") },
    { value: "byUnit", label: t("byUnit") },
  ];

  // Zod schema for scale inputs
  const scaleSchema = useMemo(
    () =>
      z
        .object({
          maxValue: z
            .string()
            .refine((v) => v.trim() === "" || v.length <= 7, t("validation.maxLength"))
            .refine((v) => v.trim() === "" || /^-?\d+$/.test(v.trim()), t("validation.integerOnly"))
            .refine(
              (v) => v.trim() === "" || Number.isFinite(Number(v)),
              t("validation.invalidValue"),
            ),
          minValue: z
            .string()
            .refine((v) => v.trim() === "" || v.length <= 7, t("validation.maxLength"))
            .refine((v) => v.trim() === "" || /^-?\d+$/.test(v.trim()), t("validation.integerOnly"))
            .refine(
              (v) => v.trim() === "" || Number.isFinite(Number(v)),
              t("validation.invalidValue"),
            ),
        })
        .superRefine((data, ctx) => {
          const maxTrimmed = data.maxValue.trim();
          const minTrimmed = data.minValue.trim();
          if (
            maxTrimmed !== "" &&
            minTrimmed !== "" &&
            Number.isFinite(Number(maxTrimmed)) &&
            Number.isFinite(Number(minTrimmed)) &&
            Number(maxTrimmed) <= Number(minTrimmed)
          ) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: t("validation.invalidValue"),
              path: ["minValue"],
            });
          }
        }),
    [t],
  );

  const scaleForm = useForm<z.infer<typeof scaleSchema>>({
    resolver: zodResolver(scaleSchema),
    mode: "onChange",
    defaultValues: { maxValue, minValue },
  });

  /** Sync form value → Zustand store on blur & trigger cross-field validation */
  const handleScaleBlur = () => {
    const values = scaleForm.getValues();
    if (values.maxValue !== undefined) setMaxValue(values.maxValue);
    if (values.minValue !== undefined) setMinValue(values.minValue);
    scaleForm.trigger();
  };

  /**
   * Compute xAxis zoom range declaratively from seriesData timestamps.
   * This avoids imperative setExtremes() calls that cause additional layout recalculations.
   */
  /**
   * Parse API time string as UTC.
   * "2026-03-03 14:11:00.0" → UTC epoch ms
   */
  const parseTimeAsUTC = useCallback(
    (timeStr: string): number => new Date(timeStr.replace(" ", "T").replace(/\.0$/, "")).getTime(),
    [],
  );

  /** Timestamp đã parse của dataDateFrom/dataDateTo */
  const frameTo = useMemo(
    () => (dataDateTo ? parseTimeAsUTC(dataDateTo) : null),
    [dataDateTo, parseTimeAsUTC],
  );
  const frameFrom = useMemo(
    () => (dataDateFrom ? parseTimeAsUTC(dataDateFrom) : null),
    [dataDateFrom, parseTimeAsUTC],
  );

  /**
   * Dummy Series: 2 điểm tàng hình tại dataDateFrom và dataDateTo
   * để kéo căng trục X theo khung thời gian từ API
   */
  const dummySeries: [number, null][] = useMemo(() => {
    if (frameFrom !== null && frameTo !== null) {
      return [
        [frameFrom, null],
        [frameTo, null],
      ];
    }
    return [];
  }, [frameFrom, frameTo]);

  /**
   * Compute xAxis zoom range dựa trên dataDateFrom/dataDateTo (Dummy Series frame).
   * Ưu tiên scroll viewport về vùng có data thực (dataMax).
   * Nếu không có data thực → fallback về frameTo (dataDateTo).
   * ALL → hiển thị toàn bộ từ dataDateFrom đến dataDateTo.
   */
  const xAxisZoomRange = useMemo(() => {
    // Custom zoom → Highcharts tự quản lý viewport, không set min/max
    if (activeZoom === -1) return null;

    // Tìm timestamp lớn nhất của data thực
    let dataMax = 0;
    for (const s of seriesData) {
      for (const point of s.data) {
        if (point[0] > dataMax) dataMax = point[0];
      }
    }

    // Nếu có khung Dummy Series → dùng nó làm chuẩn
    if (frameTo !== null && frameFrom !== null) {
      if (activeZoom === 0) {
        // ALL: hiển thị toàn bộ khung
        return { min: frameFrom, max: frameTo };
      }
      // Neo bên phải: ưu tiên vùng có data, fallback về frameTo
      const anchor = dataMax > 0 ? dataMax : frameTo;
      return {
        min: anchor - activeZoom * 60 * 1000,
        max: anchor,
      };
    }

    // Fallback: logic cũ khi không có dataDateFrom/dataDateTo
    if (activeZoom === 0) return { min: undefined, max: undefined };
    if (dataMax <= 0) return { min: undefined, max: undefined };
    return {
      min: dataMax - activeZoom * 60 * 1000,
      max: dataMax,
    };
  }, [seriesData, activeZoom, frameFrom, frameTo]);

  /**
   * Single source of truth for chart options.
   * ALL config (scale, zoom, tick intervals) is declarative — no imperative chart manipulation.
   * This ensures only ONE chart.update() per data refetch, preventing progressive shrinking.
   */

  /**
   * Debounced handler cho navigator/scrollbar zoom.
   * Dùng module-level timer để tránh React state update liên tục khi kéo.
   */
  const handleNavigatorZoom = useCallback(
    (newMin: number, newMax: number) => {
      if (zoomDebounceTimer) {
        clearTimeout(zoomDebounceTimer);
      }
      zoomDebounceTimer = setTimeout(() => {
        const durationMs = newMax - newMin;
        const tolerance = 30 * 1000;

        // Kiểm tra có khớp full range (ALL) không
        if (frameFrom !== null && frameTo !== null) {
          const fullRange = frameTo - frameFrom;
          if (Math.abs(durationMs - fullRange) < tolerance) {
            setActiveZoom(0);
            return;
          }
        }

        // Kiểm tra có khớp zoom option nào không (5, 10, 30 phút)
        for (const opt of ZOOM_OPTIONS) {
          if (opt.value === 0) continue;
          const optMs = opt.value * 60 * 1000;
          if (Math.abs(durationMs - optMs) < tolerance) {
            setActiveZoom(opt.value);
            return;
          }
        }

        // Không khớp option nào → non-active
        setActiveZoom(-1);
      }, 300);
    },
    [setActiveZoom, frameFrom, frameTo],
  );

  const options = useMemo(
    () =>
      getTrendChartOptions(
        seriesData,
        yGroupMode,
        debouncedMaxScale,
        debouncedMinScale,
        activeZoom,
        xAxisZoomRange,
        hiddenSeries,
        dummySeries,
        handleNavigatorZoom,
      ),
    [
      seriesData,
      yGroupMode,
      debouncedMaxScale,
      debouncedMinScale,
      activeZoom,
      xAxisZoomRange,
      hiddenSeries,
      dummySeries,
      handleNavigatorZoom,
    ],
  );

  /** @param value - New scale mode ("auto" | "manual") */
  const handleScaleModeChange = useCallback(
    (value: string) => {
      setScaleMode(value as "auto" | "manual");
      // Reset only invalid fields, keep valid values
      const { errors } = scaleForm.formState;
      if (errors.maxValue) {
        scaleForm.setValue("maxValue", "", { shouldValidate: false });
        setMaxValue("");
      }
      if (errors.minValue) {
        scaleForm.setValue("minValue", "", { shouldValidate: false });
        setMinValue("");
      }
      scaleForm.clearErrors();
    },
    [setScaleMode, scaleForm, setMaxValue, setMinValue],
  );

  /** @param value - Dropdown value ("byPoint" | "byUnit") */
  const handleGraduationChange = useCallback(
    (value: string) => {
      const mode = value === "byUnit" ? "unit" : "point";
      onYGroupModeChange?.(mode);
    },
    [onYGroupModeChange],
  );

  /** Handle zoom button click — only sets state, chart updates via options. */
  const handleZoom = useCallback(
    (minutes: number) => {
      setActiveZoom(minutes);
    },
    [setActiveZoom],
  );

  return (
    <div className="space-y-3">
      <div className="flex items-start gap-4 flex-wrap justify-between rounded-lg border border-border bg-white px-5 py-4">
        <div className="flex items-start gap-4">
          <ASelect
            label={t("scale")}
            options={scaleOptions}
            value={scaleMode}
            onChange={handleScaleModeChange}
            size="md"
            className="lg:w-[250px] w-[150px]"
            classNames={{ wrapper: "w-auto", label: "bg-white" }}
          />
          <Controller
            control={scaleForm.control}
            name="maxValue"
            render={({ field, fieldState }) => (
              <AField data-invalid={fieldState.invalid} className="gap-1 w-auto">
                <AInput
                  {...field}
                  onBlur={() => {
                    field.onBlur();
                    handleScaleBlur();
                  }}
                  label={t("maxValue")}
                  variant="md"
                  className="w-[120px]"
                  classNames={{ wrapper: "w-auto", label: "bg-white" }}
                  disabled={!isManual}
                  placeholder={isManual ? "Max" : ""}
                  aria-invalid={fieldState.invalid}
                />
                {fieldState.error && (
                  <AFieldError className="!w-[120px]">{fieldState.error.message}</AFieldError>
                )}
              </AField>
            )}
          />
          <Controller
            control={scaleForm.control}
            name="minValue"
            render={({ field, fieldState }) => (
              <AField data-invalid={fieldState.invalid} className="gap-1 w-auto">
                <AInput
                  {...field}
                  onBlur={() => {
                    field.onBlur();
                    handleScaleBlur();
                  }}
                  label={t("minValue")}
                  variant="md"
                  className="w-[120px]"
                  classNames={{ wrapper: "w-auto", label: "bg-white" }}
                  disabled={!isManual}
                  placeholder={isManual ? "Min" : ""}
                  aria-invalid={fieldState.invalid}
                />
                {fieldState.error && (
                  <AFieldError className="!w-[120px]">{fieldState.error.message}</AFieldError>
                )}
              </AField>
            )}
          />
        </div>
        <div className="flex-1 lg:flex items-center justify-center hidden">
          <div className="w-px h-[40px] bg-border" />
        </div>
        <ASelect
          label={t("graduation")}
          options={graduationOptions}
          value={yGroupMode === "unit" ? "byUnit" : "byPoint"}
          onChange={handleGraduationChange}
          size="md"
          className="lg:w-[250px] w-[150px]"
          classNames={{ wrapper: "w-auto", label: "bg-white" }}
        />
      </div>

      <div className="bg-white border border-border shadow-sm rounded-2xl p-7">
        <div className="flex flex-col gap-4 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4 bg-[#f1f5f9] rounded-lg pl-[18px] pr-1 py-1">
              <span className="text-[12px] text-[#0f172a] tracking-[0.4px]">{t("zoom")}</span>
              <div className="flex items-center bg-white rounded p-0.5">
                {ZOOM_OPTIONS.map((opt) => {
                  const isActive = activeZoom === opt.value;
                  return (
                    <button
                      key={opt.value}
                      onClick={() => handleZoom(opt.value)}
                      className={`px-[18px] py-[2px] text-[14px] rounded transition-colors tracking-[0.25px] leading-5 ${
                        isActive ? "bg-[#178d23] text-white" : "text-[#94a3b8] hover:text-[#64748b]"
                      }`}
                    >
                      {opt.label === "ALL" ? "ALL" : opt.label + t("min")}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            {seriesData.map((s, index) => {
              const isHidden = hiddenSeries.has(index);
              return (
                <button
                  key={s.name}
                  type="button"
                  className="flex items-center gap-1.5 cursor-pointer transition-opacity"
                  style={{ opacity: isHidden ? 0.3 : 1 }}
                  onClick={() => {
                    setHiddenSeries((prev) => {
                      const next = new Set(prev);
                      if (next.has(index)) next.delete(index);
                      else next.add(index);
                      return next;
                    });
                  }}
                >
                  <span
                    className="w-3 h-3 rounded-full inline-block shrink-0"
                    style={{ backgroundColor: s.color }}
                  />
                  <span className="text-[12px] text-[#475569] tracking-[0.4px] leading-4">
                    {s.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {seriesData.length === 0 ? (
          <div
            className="w-full flex items-center justify-center rounded-lg border border-border bg-white"
            style={{ height: 420 }}
          >
            <span className="text-sm text-muted-foreground">{t("noPointSelected")}</span>
          </div>
        ) : (
          <div className="w-full" style={{ minHeight: 420 }}>
            <AChartWrapper
              highcharts={Highcharts}
              constructorType="stockChart"
              immutable
              options={options}
            />
          </div>
        )}
      </div>
    </div>
  );
};
