import Highcharts from "highcharts/highstock";
import HighchartsReact from "highcharts-react-official";
import { useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { AInput } from "@/components/atoms/a-input/a-input";
import { ASelect } from "@/components/atoms/a-select/a-select";

export interface TrendSeriesConfig {
  name: string;
  data: [number, number][];
  color: string;
  unit: string;
}

interface OTrendGraphChartProps {
  seriesData: TrendSeriesConfig[];
  /** "point" = each series own axis, "unit" = group by unit */
  yGroupMode?: "point" | "unit";
}

/** Offset between adjacent axes on the same side (px) */
const AXIS_OFFSET = 50;

/**
 * Build yAxis config following docs.md logic:
 * - Points 1-4 (index 0-3): LEFT side
 * - Points 5-8 (index 4-7): RIGHT side
 * - Offset increases by AXIS_OFFSET for each axis on the same side
 * - Each axis colored to match its series
 */
const buildYAxes = (
  seriesData: TrendSeriesConfig[],
  yGroupMode: "point" | "unit",
): { yAxes: Highcharts.YAxisOptions[]; yAxisMapping: number[] } => {
  const halfIndex = Math.ceil(seriesData.length / 2);
  if (yGroupMode === "unit") {
    // --- Unit grouping: merge axes that share the same unit ---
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
        title: {
          text: s.unit,
          align: "high",
          rotation: 0,
          y: -20,
          x: isRight ? 5 : -5,
          style: { color: s.color, fontSize: "12px" },
        },
        labels: { style: { color: s.color, fontSize: "12px" } },
        opposite: isRight,
        offset: sideCount * AXIS_OFFSET,
        gridLineWidth: 1,
        gridLineDashStyle: "Solid",
        gridLineColor: "#e5e7eb",
        lineWidth: 0,
      });
    });

    return { yAxes, yAxisMapping };
  }

  // --- Point mode: each series gets its own axis ---
  let leftCount = 0;
  let rightCount = 0;
  const yAxes: Highcharts.YAxisOptions[] = seriesData.map((s, index) => {
    const isRight = index >= halfIndex;
    const sideCount = isRight ? rightCount++ : leftCount++;

    return {
      title: {
        text: s.unit,
        align: "high",
        rotation: 0,
        y: -20,
        x: isRight ? 5 : -5,
        style: { color: s.color, fontSize: "12px" },
      },
      labels: { style: { color: s.color, fontSize: "12px" } },
      opposite: isRight,
      offset: sideCount * AXIS_OFFSET,
      gridLineWidth: 1,
      gridLineDashStyle: "Solid",
      gridLineColor: "#e5e7eb",
      lineWidth: 0,
    };
  });

  const yAxisMapping = seriesData.map((_, i) => i);
  return { yAxes, yAxisMapping };
};

const getTrendChartOptions = (
  seriesData: TrendSeriesConfig[],
  yGroupMode: "point" | "unit",
): Highcharts.Options => {
  const { yAxes, yAxisMapping } = buildYAxes(seriesData, yGroupMode);

  // Calculate dynamic margins based on axis count
  const halfIdx = Math.ceil(seriesData.length / 2);
  const leftAxesCount = seriesData.filter((_, i) => i < halfIdx).length;
  const rightAxesCount = seriesData.filter((_, i) => i >= halfIdx).length;
  const marginLeft = Math.max(60, leftAxesCount * AXIS_OFFSET + 30);
  const marginRight = Math.max(60, rightAxesCount * AXIS_OFFSET + 30);

  const series: Highcharts.SeriesOptionsType[] = seriesData.map((s, i) => ({
    type: "spline" as const,
    name: s.name,
    data: s.data,
    color: s.color,
    yAxis: yAxisMapping[i],
    marker: { enabled: false },
    lineWidth: 2,
  }));

  return {
    chart: {
      type: "spline",
      height: 420,
      backgroundColor: "transparent",
      style: { fontFamily: "Noto Sans JP, sans-serif" },
      marginLeft,
      marginRight,
      animation: false,
      zooming: { mouseWheel: { enabled: false } },
    },
    title: { text: undefined },
    credits: { enabled: false },
    xAxis: {
      type: "datetime",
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
      spline: { marker: { enabled: false }, lineWidth: 2 },
      series: { animation: false },
    },
    legend: { enabled: false },
    tooltip: {
      shared: true,
      useHTML: true,
      headerFormat:
        '<span style="font-size:12px;font-weight:bold">{point.key:%H:%M:%S}</span><br/>',
      pointFormat:
        '<span style="color:{series.color}">●</span> {series.name}: <b>{point.y:.1f}</b><br/>',
    },
    rangeSelector: { enabled: false },
    navigator: {
      enabled: true,
      height: 30,
      series: { type: "areaspline", fillColor: "rgba(59,130,246,0.1)", lineWidth: 1 },
      xAxis: {
        labels: {
          style: { fontSize: "11px", color: "#6b7280" },
          format: "{value:%H:%M}",
        },
      },
      handles: {
        backgroundColor: "#3b82f6",
        borderColor: "#93c5fd",
        height: 30,
      },
      outlineColor: "#e5e7eb",
      outlineWidth: 1,
      maskFill: "rgba(59,130,246,0.1)",
    },
    scrollbar: {
      enabled: true,
      barBorderWidth: 0,
      barBackgroundColor: "#9ca3af",
      trackBackgroundColor: "#f3f4f6",
      trackBorderWidth: 0,
      margin: 6,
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

export const OTrendGraphChart = ({ seriesData, yGroupMode = "point" }: OTrendGraphChartProps) => {
  const { t } = useTranslation("trend-graph");
  const chartRef = useRef<HighchartsReact.RefObject>(null);
  const [activeZoom, setActiveZoom] = useState(10);

  const scaleOptions = [{ value: "auto", label: t("auto") }];
  const graduationOptions = [{ value: "byPoint", label: t("byPoint") }];

  const options = useMemo(
    () => getTrendChartOptions(seriesData, yGroupMode),
    [seriesData, yGroupMode],
  );

  const handleZoom = (minutes: number) => {
    setActiveZoom(minutes);
    const chart = chartRef.current?.chart;
    if (!chart) return;
    if (minutes === 0) {
      chart.zoomOut();
    } else {
      const xAxis = chart.xAxis[0];
      const extremes = xAxis.getExtremes();
      const max = extremes.dataMax ?? extremes.max ?? 0;
      xAxis.setExtremes(max - minutes * 60 * 1000, max);
    }
  };

  return (
    <div className="space-y-3">
      {/* Chart Settings Bar */}
      <div className="flex items-end gap-4 flex-wrap rounded-lg border border-border bg-white px-5 py-4">
        <ASelect
          label={t("scale")}
          options={scaleOptions}
          value="auto"
          size="md"
          className="w-[180px] bg-background-secondary"
          classNames={{ wrapper: "w-auto" }}
        />
        <AInput
          label={t("maxValue")}
          variant="md"
          className="w-[120px] bg-background-secondary"
          classNames={{ wrapper: "w-auto" }}
          defaultValue="3000"
          readOnly
        />
        <AInput
          label={t("minValue")}
          variant="md"
          className="w-[120px] bg-background-secondary"
          classNames={{ wrapper: "w-auto" }}
          defaultValue="5"
          readOnly
        />
        <div className="flex-1" />
        <ASelect
          label={t("graduation")}
          options={graduationOptions}
          value="byPoint"
          size="md"
          className="w-[200px] bg-background-secondary"
          classNames={{ wrapper: "w-auto" }}
        />
      </div>

      {/* Zoom buttons + Legend */}
      <div className="flex items-center justify-between">
        {/* Zoom — Figma: slate-100 outer, white inner pill, green active */}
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
        {/* Legend — Figma: 16x16 dots, #475569 text */}
        <div className="flex items-center gap-4 h-4 bg-white">
          {seriesData.map((s) => (
            <div key={s.name} className="flex items-center gap-1">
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

      {/* Chart */}
      <div className="w-full">
        <HighchartsReact
          highcharts={Highcharts}
          constructorType="stockChart"
          options={options}
          ref={chartRef}
        />
      </div>
    </div>
  );
};
