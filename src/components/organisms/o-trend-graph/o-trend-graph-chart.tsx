import { zodResolver } from "@hookform/resolvers/zod";
import Highcharts from "highcharts/highstock";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { z } from "zod";
import { useShallow } from "zustand/shallow";

import type HighchartsReact from "highcharts-react-official";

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

      const isRight = seriesIdx >= halfIndex;
      const sideCount = isRight ? rightCount++ : leftCount++;

      yAxes.push({
        visible: s.hasData,
        title: {
          text: s.unit,
          align: "high",
          rotation: 0,
          offset: 0,
          y: -10,
          x: isRight ? 20 : -20,
          style: { color: s.color, fontSize: "12px" },
        },
        labels: {
          align: isRight ? "left" : "right",
          x: isRight ? 8 : -8,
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
        gridLineWidth: axisIdx === 0 ? 1 : 0,
        gridLineDashStyle: "Solid",
        gridLineColor: "#e5e7eb",
        lineWidth: 0,
      });
    });

    return { yAxes, yAxisMapping };
  }

  let leftCount = 0;
  let rightCount = 0;
  const yAxes: Highcharts.YAxisOptions[] = seriesData.map((s, index) => {
    const isRight = index >= halfIndex;
    const sideCount = isRight ? rightCount++ : leftCount++;

    return {
      visible: s.hasData,
      title: {
        text: s.unit,
        align: "high",
        rotation: 0,
        offset: 0,
        y: -10,
        x: isRight ? 20 : -20,
        style: { color: s.color, fontSize: "12px" },
      },
      labels: {
        align: isRight ? "left" : "right",
        x: isRight ? 20 : -20,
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
      gridLineWidth: index === 0 ? 1 : 0,
      gridLineDashStyle: "Solid",
      gridLineColor: "#e5e7eb",
      lineWidth: 0,
    };
  });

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
): Highcharts.Options => {
  const { yAxes, yAxisMapping } = buildYAxes(seriesData, yGroupMode, maxScale, minScale);

  const halfIdx = Math.ceil(seriesData.length / 2);
  const leftAxesCount = seriesData.filter((_, i) => i < halfIdx).length;
  const rightAxesCount = seriesData.filter((_, i) => i >= halfIdx).length;
  const marginLeft = Math.max(60, leftAxesCount * AXIS_OFFSET + 30);
  const marginRight = Math.max(60, rightAxesCount * AXIS_OFFSET + 30);

  // When points are selected but data arrays are empty, draw flat Y=0 lines
  const now = Date.now();
  const emptyFallbackData: [number, number][] = [
    [now - 5 * 60 * 1000, 0],
    [now, 0],
  ];

  const mainSeries: Highcharts.SeriesOptionsType[] = seriesData.map((s, i) => ({
    type: "spline" as const,
    name: s.name,
    data: s.data.length > 0 ? s.data : emptyFallbackData,
    color: s.color,
    visible: s.hasData,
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

  const series: Highcharts.SeriesOptionsType[] = [...mainSeries, ...naSeries];

  // Check if any series has actual data points
  const hasAnyData = seriesData.some((s) => s.data.length > 0 || s.naData.length > 0);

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
      minTickInterval: 60_000,
      gridLineWidth: 0,
      lineColor: "#e5e7eb",
      tickColor: "#e5e7eb",
      labels: {
        format: "{value:%H:%M}",
        style: { color: "#475569", fontSize: "12px" },
      },
      minRange: 300000,
      dateTimeLabelFormats: {
        // Format hiển thị giờ trên vạch chia
        second: "%H:%M:%S", // Nếu khoảng cách rất nhỏ (giây)
        minute: "%H:%M", // Nếu khoảng cách lớn hơn (phút)
      },
      ...(hasAnyData
        ? {}
        : {
            min: now - 5 * 60 * 1000,
            max: now,
            labels: { enabled: false },
            tickLength: 0,
          }),
    },
    yAxis: yAxes.map((axis, idx) => ({
      ...axis,
      ...(hasAnyData ? {} : { min: 0, max: 100 }),
      ...(idx > 0 ? { linkedTo: 0 } : {}),
    })),
    plotOptions: {
      spline: {
        marker: { enabled: false },
        lineWidth: 2,
        connectNulls: false,
      },
      series: { animation: false },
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
          if (p.series.name.endsWith("N/A")) return;
          const matchedSeries = seriesData.find((s) => s.name === p.series.name);
          const unit = matchedSeries?.unit ?? "";
          const value = p.y !== null && p.y !== undefined ? String(p.y) : "N/A";
          html += `<tr>
            <td><span style="color:${p.series.color};font-size:14px">●</span></td>
            <td style="padding-right:12px;color:#475569;font-size:12px">${p.series.name}</td>
            <td style="text-align:right;font-weight:500;font-size:12px">${value}${unit}</td>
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

export const OTrendGraphChart = ({
  seriesData,
  yGroupMode = "point",
  onYGroupModeChange,
}: OTrendGraphChartProps) => {
  const { t } = useTranslation("trend-graph");
  const chartRef = useRef<HighchartsReact.RefObject | null>(null);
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

  // Sync form values → Zustand store & trigger cross-field validation
  useEffect(() => {
    const subscription = scaleForm.watch((values) => {
      if (values.maxValue !== undefined) setMaxValue(values.maxValue);
      if (values.minValue !== undefined) setMinValue(values.minValue);
      // Trigger full schema validation (including superRefine max > min)
      scaleForm.trigger();
    });
    return () => subscription.unsubscribe();
  }, [scaleForm, setMaxValue, setMinValue]);

  // Options without scale — scale is applied imperatively via applyScaleToChart
  // to avoid full chart re-render (and progressive layout shrinking) on every keystroke
  const options = useMemo(
    () => getTrendChartOptions(seriesData, yGroupMode, null, null),
    [seriesData, yGroupMode],
  );

  /**
   * Apply max/min to all Y-axes using setExtremes (not axis.update).
   * setExtremes only changes the data range without triggering full axis reconfiguration,
   * preventing progressive chart shrinking from repeated layout recalculations.
   * Skips navigator axis.
   */
  const applyScaleToChart = useCallback(() => {
    const chart = chartRef.current?.chart;
    if (!chart) return;
    for (let i = 0; i < chart.yAxis.length; i++) {
      const axis = chart.yAxis[i];
      const isNavigator = axis.userOptions?.className?.includes("highcharts-navigator");
      if (isNavigator) continue;
      axis.setExtremes(minScale ?? undefined, maxScale ?? undefined, false);
    }
    chart.redraw();
  }, [maxScale, minScale]);

  useEffect(() => {
    applyScaleToChart();
  }, [applyScaleToChart]);

  /**
   * Handle scale mode change.
   * When switching back to "auto", reset maxValue and minValue via store action.
   *
   * @param value - New scale mode ("auto" | "manual")
   */
  const handleScaleModeChange = useCallback(
    (value: string) => {
      setScaleMode(value as "auto" | "manual");
    },
    [setScaleMode],
  );

  /**
   * Handle graduation change (group axes by point or by unit).
   *
   * @param value - Dropdown value ("byPoint" | "byUnit")
   */
  const handleGraduationChange = useCallback(
    (value: string) => {
      const mode = value === "byUnit" ? "unit" : "point";
      onYGroupModeChange?.(mode);
    },
    [onYGroupModeChange],
  );

  /**
   * Apply zoom to chart via imperative Highcharts API (no state change).
   * Called from useEffect AFTER render completes to avoid conflicts.
   * @param minutes - Number of minutes to zoom (0 = ALL)
   */
  const applyZoom = useCallback((minutes: number) => {
    const chart = chartRef.current?.chart;
    if (!chart) return;

    const xAxis = chart.xAxis[0];
    if (!xAxis) return;

    if (minutes === 0) {
      // ALL: reset zoom, let Highcharts auto-calculate tick interval
      xAxis.update(
        {
          tickInterval: undefined,
          labels: {
            format: "{value:%H:%M}",
            style: { color: "#475569", fontSize: "12px" },
          },
        },
        false,
      );
      chart.zoomOut();
    } else {
      // Zoom to last N minutes
      const extremes = xAxis.getExtremes();
      const max = extremes.dataMax ?? extremes.max ?? 0;
      if (max <= 0) return;

      const min = max - minutes * 60 * 1000;

      // Tick interval mapping: zoom level → label spacing
      const tickIntervalMap: Record<number, number> = {
        5: 30 * 1000, // 30 seconds
        10: 60 * 1000, // 1 minute
        30: 5 * 60 * 1000, // 5 minutes
      };
      const tickInterval = tickIntervalMap[minutes] ?? 60 * 1000;
      const labelFormat = minutes === 5 ? "{value:%H:%M:%S}" : "{value:%H:%M}";

      // Set extremes first (no redraw)
      xAxis.setExtremes(min, max, false);

      // Then update axis config with redraw to render labels correctly
      // Use minTickInterval (not tickInterval) so Highcharts auto-spaces
      // labels wider when chart area is narrow, preventing overlap
      xAxis.update(
        {
          tickInterval: undefined,
          minTickInterval: tickInterval,
          labels: {
            format: labelFormat,
            style: { color: "#475569", fontSize: "12px" },
          },
        },
        true,
      );
    }
  }, []);

  /**
   * Handle zoom button click — only sets state.
   * The actual chart manipulation is done by the useEffect below.
   * @param minutes - Number of minutes to zoom (0 = ALL)
   */
  const handleZoom = useCallback(
    (minutes: number) => {
      setActiveZoom(minutes);
    },
    [setActiveZoom],
  );

  /**
   * Apply zoom AFTER render completes whenever activeZoom or seriesData changes.
   * Uses setTimeout to ensure the chart has been fully rendered by Highcharts.
   */
  useEffect(() => {
    const timer = setTimeout(() => {
      applyZoom(activeZoom);
    }, 150);
    return () => clearTimeout(timer);
  }, [activeZoom, seriesData, applyZoom]);

  return (
    <div className="space-y-3">
      <div className="flex items-end gap-4 flex-wrap justify-between rounded-lg border border-border bg-white px-5 py-4">
        <div className="flex items-center gap-4">
          <ASelect
            label={t("scale")}
            options={scaleOptions}
            value={scaleMode}
            onChange={handleScaleModeChange}
            size="md"
            className="w-[250px]"
            classNames={{ wrapper: "w-auto" }}
          />
          <Controller
            control={scaleForm.control}
            name="maxValue"
            render={({ field, fieldState }) => (
              <AField data-invalid={fieldState.invalid} className="gap-1 w-auto">
                <AInput
                  {...field}
                  label={t("maxValue")}
                  variant="md"
                  className="w-[120px]"
                  classNames={{ wrapper: "w-auto" }}
                  maxLength={7}
                  disabled={!isManual}
                  placeholder={isManual ? "Max" : ""}
                  aria-invalid={fieldState.invalid}
                />
                {fieldState.error && <AFieldError>{fieldState.error.message}</AFieldError>}
              </AField>
            )}
          />
          <Controller
            control={scaleForm.control}
            name="minValue"
            render={({ field, fieldState }) => (
              <div className="flex items-center gap-2">
                <AField data-invalid={fieldState.invalid} className="gap-1 w-auto">
                  <AInput
                    {...field}
                    label={t("minValue")}
                    variant="md"
                    className="w-[120px]"
                    classNames={{ wrapper: "w-auto" }}
                    maxLength={7}
                    disabled={!isManual}
                    placeholder={isManual ? "Min" : ""}
                    aria-invalid={fieldState.invalid}
                  />
                </AField>
                {fieldState.error && (
                  <AFieldError className="whitespace-nowrap">
                    {fieldState.error.message}
                  </AFieldError>
                )}
              </div>
            )}
          />
        </div>
        <div className="flex-1 flex items-center justify-center">
          <div className="w-px h-[40px] bg-border" />
        </div>
        <ASelect
          label={t("graduation")}
          options={graduationOptions}
          value={yGroupMode === "unit" ? "byUnit" : "byPoint"}
          onChange={handleGraduationChange}
          size="md"
          className="w-[250px]"
          classNames={{ wrapper: "w-auto" }}
        />
      </div>

      <div className="bg-white rounded-2xl p-7">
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
                    const chart = chartRef.current?.chart;
                    if (!chart || !chart.series[index]) return;
                    const series = chart.series[index];
                    series.setVisible(!series.visible);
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
          <div className="w-full">
            <AChartWrapper
              highcharts={Highcharts}
              constructorType="stockChart"
              options={options}
              chartRef={chartRef}
            />
          </div>
        )}
      </div>
    </div>
  );
};
