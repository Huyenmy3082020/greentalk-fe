import Highcharts from "highcharts";
import React from "react";

import type { ARangeSelectorButton } from "@/components/atoms/a-chart";
import type HighchartsReact from "highcharts-react-official";

const MS = {
  MINUTE: 60_000,
  HOUR: 3_600_000,
  DAY: 86_400_000,
  WEEK: 7 * 86_400_000,
  MONTH: 30 * 86_400_000,
  YEAR: 365 * 86_400_000,
};

export const RANGE_BUTTONS = {
  time: (labels: {
    twelveHours: string;
    oneDay: string;
    oneWeek: string;
  }): ARangeSelectorButton[] => [
    { key: "12h", label: labels.twelveHours, rangeMs: 12 * MS.HOUR },
    { key: "1day", label: labels.oneDay, rangeMs: MS.DAY },
    { key: "1week", label: labels.oneWeek, rangeMs: MS.WEEK },
  ],
  day: (labels: {
    oneWeek: string;
    oneMonth: string;
    threeMonths: string;
  }): ARangeSelectorButton[] => [
    { key: "1week", label: labels.oneWeek, rangeMs: MS.WEEK },
    { key: "1month", label: labels.oneMonth, rangeMs: MS.MONTH },
    { key: "3months", label: labels.threeMonths, rangeMs: 3 * MS.MONTH },
  ],
  month: (labels: {
    halfYear: string;
    oneYear: string;
    threeYears: string;
  }): ARangeSelectorButton[] => [
    { key: "6months", label: labels.halfYear, rangeMs: 6 * MS.MONTH },
    { key: "1year", label: labels.oneYear, rangeMs: MS.YEAR },
    { key: "3years", label: labels.threeYears, rangeMs: 3 * MS.YEAR },
  ],
} as const;
export function useChartRangeSelector(
  chartRef: React.RefObject<HighchartsReact.RefObject | null>,
  buttons: ARangeSelectorButton[],
  /**
   * Callback sau khi zoom — dùng để lưu activeKey vào store
   * tương đương: zoomKey trong useMGRealTimeStore
   */
  onZoom?: (key: string) => void,
) {
  const [activeKey, setActiveKey] = React.useState<string | null>(buttons[0]?.key ?? null);

  React.useEffect(() => {
    setActiveKey(buttons[0]?.key ?? null);
  }, [buttons]);

  // Reset activeKey khi user kéo navigator hoặc zoom bằng tay
  // tương đương: Highcharts native deselect button khi drag
  const handleExternalZoom = React.useCallback(() => {
    setActiveKey(null);
  }, []);

  // Gắn setExtremes listener vào chart sau khi mount
  React.useEffect(() => {
    const chart = chartRef.current?.chart;
    if (!chart) return;

    const xAxis = chart.xAxis[0];
    // Highcharts.addEvent trả về cleanup function
    const removeSetExtremesListener = Highcharts.addEvent(
      xAxis,
      "setExtremes",
      (e: Highcharts.AxisSetExtremesEventObject) => {
        // trigger = 'navigator' khi kéo navigator
        // trigger = 'zoom' khi drag zoom trên chart
        // trigger = 'rangeSelectorButton' là do native (không dùng ở đây)
        if (e.trigger === "navigator" || e.trigger === "zoom") {
          setActiveKey(null);
        }
      },
    );

    return () => {
      removeSetExtremesListener();
    };
  }, [chartRef]);

  const handleSelect = React.useCallback(
    (key: string) => {
      const chart = chartRef.current?.chart;
      if (!chart) return;

      const btn = buttons.find((b) => b.key === key);
      if (!btn) return;

      const xAxis = chart.xAxis[0];

      // cast: dataMin/dataMax không có trong Highcharts type definitions
      // nhưng tồn tại trên Axis object tại runtime
      const axisExt = xAxis as Highcharts.Axis & { dataMin?: number; dataMax?: number };
      const dataMin = axisExt.dataMin ?? xAxis.min ?? 0;
      const dataMax = axisExt.dataMax ?? xAxis.max ?? 0;

      // currentMin/currentMax — visible range hiện tại
      const currentMin = xAxis.min ?? dataMin;
      const currentMax = xAxis.max ?? dataMax;

      // Nếu rangeMs >= toàn bộ data range → show all
      if (btn.rangeMs >= dataMax - dataMin) {
        xAxis.setExtremes(dataMin, dataMax, true, false);
        setActiveKey(key);
        onZoom?.(key);
        return;
      }

      const halfRange = btn.rangeMs / 2;

      // Center của visible range hiện tại
      const center = (currentMin + currentMax) / 2;

      // Tính newMin/newMax từ center
      let newMin = center - halfRange;
      let newMax = center + halfRange;

      // Clamp: không vượt dataMin
      if (newMin < dataMin) {
        newMin = dataMin;
        newMax = dataMin + btn.rangeMs;
      }

      // Clamp: không vượt dataMax
      if (newMax > dataMax) {
        newMax = dataMax;
        newMin = dataMax - btn.rangeMs;
      }

      // Final clamp — tránh trường hợp rangeMs > dataRange
      newMin = Math.max(newMin, dataMin);
      newMax = Math.min(newMax, dataMax);

      xAxis.setExtremes(newMin, newMax, true, false);
      setActiveKey(key);
      onZoom?.(key);
    },
    [chartRef, buttons, onZoom],
  );

  return { activeKey, setActiveKey, handleSelect, handleExternalZoom };
}
