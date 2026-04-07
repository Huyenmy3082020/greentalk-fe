import { zodResolver } from "@hookform/resolvers/zod";
import Highcharts from "highcharts/highstock";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useShallow } from "zustand/shallow";

import { getTrendErrorMessage, isTrendErrorCode } from "./o-trend-graph.helper";
import { TrendChartFilters } from "./trend-chart-filters";
import { getTrendChartOptions } from "./trend-chart-options";
import { createScaleSchema } from "./trend-chart-schema";
import { TrendChartToolbar } from "./trend-chart-toolbar";
import { ZOOM_OPTIONS, isValidNumber } from "./trend-chart.constants";

import type { OTrendGraphChartProps, TrendScaleMode } from "./trend-chart.types";
import type { z } from "zod";

import { AChartWrapper } from "@/components/atoms/a-chart";
import { ALoading } from "@/components/atoms/a-loading";
import { useTrendGraphStore } from "@/stores";

/** Debounce timer cho navigator zoom detection (module-level) */
let zoomDebounceTimer: ReturnType<typeof setTimeout> | null = null;

export const OTrendGraphChart = ({
  seriesData,
  dataDateFrom,
  dataDateTo,
  yGroupMode = "point",
  onYGroupModeChange,
  hasSelectedPoints = true,
  error,
  isLoading,
  invalidField,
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

  /** State riêng cho UI Toolbar để đổi màu nút ngay lập tức khi kéo (tránh rerender chart làm đứt drag) */
  const [uiActiveZoom, setUiActiveZoom] = useState(activeZoom);

  useEffect(() => {
    setUiActiveZoom(activeZoom);
  }, [activeZoom]);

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

  /**
   * Description: Syncs scale form values to the Zustand store when an input loses focus.
   * Triggers full form validation first; only writes a field to the store
   * if it has no validation errors and its value is defined.
   *
   * @returns {Promise<void>}
   */
  const handleScaleBlur = async () => {
    await scaleForm.trigger();
    const values = scaleForm.getValues();
    const { errors } = scaleForm.formState;
    if (!errors.maxValue && values.maxValue !== undefined) setMaxValue(values.maxValue);
    if (!errors.minValue && values.minValue !== undefined) setMinValue(values.minValue);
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
   * Description: Builds an invisible "dummy" series containing exactly two null-value points —
   * one at `dataDateFrom` and one at `dataDateTo` — so that Highcharts stretches
   * the X-axis to cover the full API time frame even when real data is sparse.
   *
   * @returns {[number, null][]} Array of `[epochMs, null]` tuples, or `[]` when
   *   either boundary timestamp is unavailable.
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

  const [customXRange, setCustomXRange] = useState<{ min: number; max: number } | null>(null);

  /**
   * Description: Computes the X-axis viewport range for the chart based on the active zoom level
   * and the API time frame (`dataDateFrom` / `dataDateTo`).
   *
   * Priority order:
   *  1. If `customXRange` is set (user is scrolling or has panned into the past),
   *     always return it as-is to prevent the chart from snapping back to the right edge.
   *  2. If `activeZoom === -1` (custom/unrecognised duration), return `null` so the
   *     chart keeps its current viewport without any programmatic override.
   *  3. When the Dummy Series frame (`frameFrom` / `frameTo`) is available:
   *     - `activeZoom === 0` (ALL) → return the full frame `[frameFrom, frameTo]`.
   *     - Otherwise → anchor the right edge to the latest real data point (`dataMax`),
   *       falling back to `frameTo` if no real data exists.
   *  4. Fallback (no frame boundaries): anchor to `dataMax` directly, or return
   *     `{ min: undefined, max: undefined }` when there is no data.
   *
   * @returns {{ min: number | undefined; max: number | undefined } | null}
   *   The computed range object, or `null` to suppress any programmatic override.
   */
  const xAxisZoomRange = useMemo(() => {
    if (customXRange) return customXRange;

    if (activeZoom === -1) return null;

    let dataMax = 0;
    for (const s of seriesData) {
      for (const point of s.data) {
        if (point[0] > dataMax) dataMax = point[0];
      }
    }

    if (frameTo !== null && frameFrom !== null) {
      if (activeZoom === 0) {
        return { min: frameFrom, max: frameTo };
      }
      const anchor = dataMax > 0 ? dataMax : frameTo;
      return {
        min: anchor - activeZoom * 60 * 1000,
        max: anchor,
      };
    }

    if (activeZoom === 0) return { min: undefined, max: undefined };
    if (dataMax <= 0) return { min: undefined, max: undefined };
    return {
      min: dataMax - activeZoom * 60 * 1000,
      max: dataMax,
    };
  }, [seriesData, activeZoom, frameFrom, frameTo, customXRange]);

  /**
   * Description: Debounced callback fired by the Highcharts navigator/scrollbar on every
   * zoom or scroll interaction. Uses a module-level timer to batch rapid
   * updates so React state is only mutated once per gesture (300 ms).
   *
   * Responsibilities:
   *  1. Match the current viewport width to a predefined zoom option.
   *  2. Immediately update toolbar button colours when the duration changes.
   *  3. After the debounce window, persist the new X range or reset to
   *     auto-scroll mode when the viewport is anchored to the rightmost data.
   *
   * @param {number} newMin - Left edge of the navigator viewport (epoch ms).
   * @param {number} newMax - Right edge of the navigator viewport (epoch ms).
   * @param {string | undefined} trigger - Highcharts event trigger type.
   *   Defined only for direct user interactions (resize); undefined for
   *   programmatic updates such as scroll/pan.
   */
  const handleNavigatorZoom = useCallback(
    (newMin: number, newMax: number, trigger: string | undefined) => {
      const durationMs = newMax - newMin;
      const tolerance = 30 * 1000;

      /** Check whether the current viewport width matches any predefined zoom option. */
      let matchedOption = -1;
      if (
        frameFrom !== null &&
        frameTo !== null &&
        Math.abs(durationMs - (frameTo - frameFrom)) < tolerance
      ) {
        matchedOption = 0;
      } else {
        for (const opt of ZOOM_OPTIONS) {
          if (opt.value === 0) continue;
          if (Math.abs(durationMs - opt.value * 60 * 1000) < tolerance) {
            matchedOption = opt.value;
            break;
          }
        }
      }

      /**
       * Update toolbar button colour immediately based on viewport width change.
       * - Resize (trigger defined) → duration changes → matchedOption may become -1
       *   → active button deselects right away.
       * - Scroll/pan (trigger undefined) → duration stays the same → matchedOption
       *   is unchanged → active button colour is preserved.
       */
      if (trigger) {
        setUiActiveZoom(matchedOption);
      }

      if (zoomDebounceTimer) {
        clearTimeout(zoomDebounceTimer);
      }
      zoomDebounceTimer = setTimeout(() => {
        let dataMax = 0;
        for (const s of seriesData) {
          for (const point of s.data) {
            if (point[0] > dataMax) dataMax = point[0];
          }
        }
        const anchor = dataMax > 0 ? dataMax : frameTo !== null ? frameTo : 0;
        const isAnchoredRight = anchor === 0 || Math.abs(newMax - anchor) < tolerance;

        /**
         * If the viewport is anchored to the right edge and matches a preset size,
         * clear `customXRange` to re-enable auto-scroll mode.
         * Otherwise, persist the manually selected range.
         */
        if (isAnchoredRight && matchedOption !== -1) {
          setCustomXRange(null);
        } else {
          setCustomXRange({ min: newMin, max: newMax });
        }

        setActiveZoom(matchedOption);
        if (trigger) setUiActiveZoom(matchedOption);
      }, 300);
    },
    [setActiveZoom, frameFrom, frameTo, seriesData],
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
      setScaleMode(value as TrendScaleMode);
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

  /**
   * Description: Handles zoom button clicks by updating the active zoom level and adjusting
   * the custom X-axis range accordingly. Only mutates state; the chart
   * re-renders declaratively through the memoized `options` object.
   *
   * @param {number} minutes - Zoom duration in minutes.
   *   - `0`  → "ALL" mode: clears custom range to show the full time frame.
   *   - `>0` with an existing `customXRange` → slides the window left from the
   *     current right edge (`customXRange.max`) by `minutes`.
   *   - `>0` without a `customXRange` → clears the range so the chart
   *     auto-anchors to the rightmost data point.
   */
  const handleZoom = useCallback(
    (minutes: number) => {
      setActiveZoom(minutes);
      setUiActiveZoom(minutes);

      if (minutes === 0) {
        setCustomXRange(null);
      } else if (customXRange) {
        setCustomXRange({
          min: customXRange.max - minutes * 60 * 1000,
          max: customXRange.max,
        });
      } else {
        setCustomXRange(null);
      }
    },
    [setActiveZoom, customXRange],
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

  console.log("first", error, error && isTrendErrorCode(error));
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
          activeZoom={uiActiveZoom}
          seriesData={seriesData}
          hiddenSeries={hiddenSeries}
          onZoom={handleZoom}
          onToggleSeries={handleToggleSeries}
        />
        {isLoading ? (
          <div
            className="w-full flex items-center justify-center rounded-lg border border-border bg-white"
            style={{ height: 420 }}
          >
            <ALoading className="size-8" />
          </div>
        ) : !hasSelectedPoints ? (
          <div
            className="w-full flex items-center justify-center rounded-lg border border-border bg-white"
            style={{ height: 420 }}
          >
            <span className="text-sm text-muted-foreground">{t("noPointSelected")}</span>
          </div>
        ) : error && isTrendErrorCode(error) ? (
          <div
            className="w-full flex items-center justify-center rounded-lg border border-border bg-white"
            style={{ height: 420 }}
          >
            <span className="text-sm text-muted-foreground whitespace-pre-wrap">
              {getTrendErrorMessage(t, error, invalidField)}
            </span>
          </div>
        ) : seriesData.some((s) => s.data.length > 0) ? (
          <div className="w-full" style={{ minHeight: 420 }}>
            <AChartWrapper
              highcharts={Highcharts}
              constructorType="stockChart"
              immutable
              options={options}
            />
          </div>
        ) : (
          <div style={{ minHeight: 420 }} />
        )}
      </div>
    </div>
  );
};
