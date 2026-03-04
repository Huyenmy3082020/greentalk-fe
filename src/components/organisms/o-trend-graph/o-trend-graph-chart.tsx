import { zodResolver } from "@hookform/resolvers/zod";
import Highcharts from "highcharts/highstock";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useShallow } from "zustand/shallow";

import { TrendChartFilters } from "./trend-chart-filters";
import { getTrendChartOptions } from "./trend-chart-options";
import { createScaleSchema } from "./trend-chart-schema";
import { TrendChartToolbar } from "./trend-chart-toolbar";
import { ZOOM_OPTIONS, isValidNumber } from "./trend-chart.constants";

import type { OTrendGraphChartProps } from "./trend-chart.types";
import type { z } from "zod";

import { AChartWrapper } from "@/components/atoms/a-chart";
import { useTrendGraphStore } from "@/stores";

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

  // Zod schema for scale inputs
  const scaleSchema = useMemo(() => createScaleSchema(t), [t]);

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
   * Parse API time string (không thêm timezone suffix → local time).
   * "2026-03-03 14:11:00.0" → epoch ms (local)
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

  /** Memoized Highcharts options — tất cả config đều declarative */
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

  /** Toggle series visibility in chart */
  const handleToggleSeries = useCallback((index: number) => {
    setHiddenSeries((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  }, []);

  return (
    <div className="space-y-3">
      <TrendChartFilters
        scaleMode={scaleMode}
        isManual={isManual}
        scaleForm={scaleForm}
        yGroupMode={yGroupMode}
        onScaleModeChange={handleScaleModeChange}
        onScaleBlur={handleScaleBlur}
        onGraduationChange={handleGraduationChange}
      />

      <div className="bg-white border border-border shadow-sm rounded-2xl p-7">
        <TrendChartToolbar
          activeZoom={activeZoom}
          seriesData={seriesData}
          hiddenSeries={hiddenSeries}
          onZoom={handleZoom}
          onToggleSeries={handleToggleSeries}
        />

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
