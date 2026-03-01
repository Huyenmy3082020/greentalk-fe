import React from "react";

import type { AChartLegendItem } from "@/components/atoms/a-chart";
import type HighchartsReact from "highcharts-react-official";

export function useChartLegend(
  chartRef: React.RefObject<HighchartsReact.RefObject | null>,
  seriesFilter?: (series: Highcharts.Series) => boolean,
  /**
   * Callback sau khi toggle series
   * Chart dùng để gọi adjustYOffset với visibleStates mới
   * Tham số: series vừa toggle + mảng visible state mới của tất cả filtered series
   */
  onAfterToggle?: (toggledSeries: Highcharts.Series, visibleStates: boolean[]) => void,
) {
  const [items, setItems] = React.useState<AChartLegendItem[]>([]);

  const getFilteredSeries = React.useCallback((): Highcharts.Series[] => {
    const chart = chartRef.current?.chart;
    if (!chart) return [];
    return chart.series.filter(
      (s) => s.type !== "flags" && (seriesFilter ? seriesFilter(s) : true),
    );
  }, [chartRef, seriesFilter]);

  // Khởi tạo legend items từ chart sau khi render
  const initLegend = React.useCallback(() => {
    const filtered = getFilteredSeries();
    const nextItems = filtered.map((s, i) => ({
      name: s.name,
      color: (s.color as string) ?? "#000",
      visible: s.visible,
      seriesIndex: i,
    }));

    setItems((prev) => {
      if (prev.length !== nextItems.length) return nextItems;
      for (let i = 0; i < prev.length; i += 1) {
        const prevItem = prev[i];
        const nextItem = nextItems[i];
        if (
          prevItem.name !== nextItem.name ||
          prevItem.color !== nextItem.color ||
          prevItem.visible !== nextItem.visible ||
          prevItem.seriesIndex !== nextItem.seriesIndex
        ) {
          return nextItems;
        }
      }
      return prev;
    });
  }, [getFilteredSeries]);

  // Toggle series khi click legend item
  const handleToggle = React.useCallback(
    (seriesIndex: number) => {
      const filtered = getFilteredSeries();
      const series = filtered[seriesIndex];
      if (!series) return;

      const nextVisible = !series.visible;

      // Toggle trực tiếp trên chart instance
      if (series.visible) series.hide();
      else series.show();

      // Update React state
      setItems((prev) =>
        prev.map((item) =>
          item.seriesIndex === seriesIndex ? { ...item, visible: nextVisible } : item,
        ),
      );

      if (onAfterToggle) {
        const visibleStates = filtered.map((s, i) => (i === seriesIndex ? nextVisible : s.visible));
        onAfterToggle(series, visibleStates);
      }
    },
    [getFilteredSeries, onAfterToggle],
  );

  return { items, initLegend, handleToggle };
}
