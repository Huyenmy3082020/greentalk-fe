import { useTranslation } from "react-i18next";

import { ZOOM_OPTIONS } from "./trend-chart.constants";

import type { TrendSeriesConfig } from "./trend-chart.types";

interface TrendChartToolbarProps {
  activeZoom: number;
  seriesData: TrendSeriesConfig[];
  hiddenSeries: Set<number>;
  onZoom: (minutes: number) => void;
  onToggleSeries: (index: number) => void;
}

/**
 * Thanh công cụ biểu đồ: Zoom buttons (5分, 10分, 30分, ALL) + Legend toggle
 */
export const TrendChartToolbar = ({
  activeZoom,
  seriesData,
  hiddenSeries,
  onZoom,
  onToggleSeries,
}: TrendChartToolbarProps) => {
  const { t } = useTranslation("trend-graph");

  return (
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
                  onClick={() => onZoom(opt.value)}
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
              onClick={() => onToggleSeries(index)}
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
  );
};
