import { zodResolver } from "@hookform/resolvers/zod";
import Highcharts from "highcharts/highstock";
import { useCallback, useEffect, useMemo, useRef } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { z } from "zod";
import { useShallow } from "zustand/shallow";

import type HighchartsReact from "highcharts-react-official";

import {
  AChartWrapper,
  getStockNavigatorOptions,
  getStockScrollbarOptions,
} from "@/components/atoms/a-chart";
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
        labels: { style: { color: s.color, fontSize: "12px" } },
        opposite: isRight,
        offset: sideCount * AXIS_OFFSET,
        max: maxScale,
        min: minScale,
        gridLineWidth: 1,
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
      labels: { style: { color: s.color, fontSize: "12px" } },
      opposite: isRight,
      offset: sideCount * AXIS_OFFSET,
      max: maxScale,
      min: minScale,
      gridLineWidth: 1,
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

  const mainSeries: Highcharts.SeriesOptionsType[] = seriesData.map((s, i) => ({
    type: "spline" as const,
    name: s.name,
    data: s.data,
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
    },
    yAxis: yAxes,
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
      backgroundColor: "#ffffff",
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
          const value = p.y !== null && p.y !== undefined ? Highcharts.numberFormat(p.y, 3) : "N/A";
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
    navigator: getStockNavigatorOptions({
      height: 20,
      margin: 6,
      seriesColor: "transparent",
      seriesFillColor: "transparent",
      seriesLineWidth: 0,
      handleHeight: 28,
      showFirstLabel: true,
      showLastLabel: true,
      labelFormatter: (value) => Highcharts.dateFormat("%H:%M", value),
    }),
    scrollbar: getStockScrollbarOptions({}),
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

  const allSeriesEmpty = seriesData.length === 0 || seriesData.every((s) => !s.hasData);

  // Zod schema for scale inputs
  const scaleSchema = useMemo(
    () =>
      z.object({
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
      }),
    [t],
  );

  const scaleForm = useForm<z.infer<typeof scaleSchema>>({
    resolver: zodResolver(scaleSchema),
    mode: "onChange",
    defaultValues: { maxValue, minValue },
  });

  // Sync form values → Zustand store
  useEffect(() => {
    const subscription = scaleForm.watch((values) => {
      if (values.maxValue !== undefined) setMaxValue(values.maxValue);
      if (values.minValue !== undefined) setMinValue(values.minValue);
    });
    return () => subscription.unsubscribe();
  }, [scaleForm, setMaxValue, setMinValue]);

  // Reset form when switching to auto mode
  useEffect(() => {
    if (!isManual) {
      scaleForm.reset({ maxValue: "", minValue: "" });
    }
  }, [isManual, scaleForm]);

  const options = useMemo(
    () => getTrendChartOptions(seriesData, yGroupMode, maxScale, minScale),
    [seriesData, yGroupMode, maxScale, minScale],
  );

  /**
   * Apply max/min to all Y-axes without full chart redraw.
   * Skips navigator axis.
   */
  const applyScaleToChart = useCallback(() => {
    const chart = chartRef.current?.chart;
    if (!chart) return;
    for (let i = 0; i < chart.yAxis.length; i++) {
      const axis = chart.yAxis[i];
      const isNavigator = axis.userOptions?.className?.includes("highcharts-navigator");
      if (isNavigator) continue;
      axis.update({ max: maxScale, min: minScale }, false);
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
   * Handle chart zoom by number of minutes.
   * If minutes = 0, zoom out to show all data.
   *
   * @param minutes - Number of minutes to zoom (0 = ALL)
   */
  const handleZoom = (minutes: number) => {
    setActiveZoom(minutes);
    const chart = chartRef.current?.chart;
    if (!chart) return;

    const xAxis = chart.xAxis[0];

    // Tick interval mapping: zoom level → label spacing
    const tickIntervalMap: Record<number, number | undefined> = {
      5: 30 * 1000, // 30 seconds
      10: 60 * 1000, // 1 minute
      30: 5 * 60 * 1000, // 5 minutes
      0: undefined, // ALL → auto
    };

    const tickInterval = tickIntervalMap[minutes];
    const labelFormat = minutes === 5 ? "{value:%H:%M:%S}" : "{value:%H:%M}";

    xAxis.update(
      {
        tickInterval: tickInterval,
        labels: {
          format: labelFormat,
          style: { color: "#475569", fontSize: "12px" },
        },
      },
      false,
    );

    if (minutes === 0) {
      chart.zoomOut();
    } else {
      const extremes = xAxis.getExtremes();
      const max = extremes.dataMax ?? extremes.max ?? 0;
      xAxis.setExtremes(max - minutes * 60 * 1000, max);
    }
  };

  /**
   * Apply initial zoom after chart mounts so the navigator,
   * scrollbar, and chart view are in sync with the active zoom button.
   */
  useEffect(() => {
    const timer = setTimeout(() => {
      handleZoom(activeZoom);
    }, 100);
    return () => clearTimeout(timer);
  }, [seriesData]); // eslint-disable-line react-hooks/exhaustive-deps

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
            className="w-[180px] bg-background-secondary"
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
                  className="w-[120px] bg-background-secondary"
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
              <AField data-invalid={fieldState.invalid} className="gap-1 w-auto">
                <AInput
                  {...field}
                  label={t("minValue")}
                  variant="md"
                  className="w-[120px] bg-background-secondary"
                  classNames={{ wrapper: "w-auto" }}
                  maxLength={7}
                  disabled={!isManual}
                  placeholder={isManual ? "Min" : ""}
                  aria-invalid={fieldState.invalid}
                />
                {fieldState.error && <AFieldError>{fieldState.error.message}</AFieldError>}
              </AField>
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
          className="w-[200px] bg-background-secondary"
          classNames={{ wrapper: "w-auto" }}
        />
      </div>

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

        <div className="flex items-center gap-4 h-4 bg-white">
          {seriesData.map((s) => (
            <div
              key={s.name}
              className="flex items-center gap-1"
              style={{ opacity: s.hasData ? 1 : 0.35 }}
            >
              <span
                className="w-4 h-4 rounded-full inline-block shrink-0"
                style={{ backgroundColor: s.color }}
              />
              <span className="text-[12px] text-[#475569] tracking-[0.4px] leading-4">
                {s.name}
              </span>
            </div>
          ))}
        </div>
      </div>

      {!allSeriesEmpty && (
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
  );
};
