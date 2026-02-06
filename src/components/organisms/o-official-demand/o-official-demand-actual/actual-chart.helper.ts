import {
  ODActualSeriesOrder,
  ODChartColor,
  type ODActualChartSeries,
  type ODActualData,
  type ODActualLegendVisibility,
} from "@/types";

export const getDefaultLegendVisibility = (): ODActualLegendVisibility => ({
  [ODActualSeriesOrder.today]: true,
  [ODActualSeriesOrder.target]: true,
  [ODActualSeriesOrder.compare_1]: true,
  [ODActualSeriesOrder.compare_2]: true,
  [ODActualSeriesOrder.compare_3]: true,
  [ODActualSeriesOrder.compare_4]: true,
  [ODActualSeriesOrder.compare_5]: true,
});

export const getActualChartSeries = (
  data: ODActualData,
  legendVisibility: ODActualLegendVisibility,
  labels: { today: string; target: string },
): ODActualChartSeries[] => {
  const series: ODActualChartSeries[] = [];

  // ===== SERIES 0: HÔM NAY (BAR) =====
  if (data.arrayValueActual0 && data.arrayValueActual0.length > 0) {
    series.push({
      id: ODActualSeriesOrder.today,
      type: "column",
      name: labels.today,
      color: ODChartColor.actualToday,
      data: data?.arrayValueActual0 ?? [],
      visible: legendVisibility[ODActualSeriesOrder.today] ?? true,
      marker: {},
    });
  }

  // ===== SERIES 1: MỤC TIÊU (LINE) =====
  if (data.arrayDesiredValueActual && data.arrayDesiredValueActual.length > 0) {
    series.push({
      id: ODActualSeriesOrder.target,
      type: "line",
      name: labels.target,
      color: ODChartColor.actualTarget,
      data: data.arrayDesiredValueActual,
      visible: legendVisibility[ODActualSeriesOrder.target] ?? true,
      marker: {
        symbol: "circle",
        lineWidth: 2,
        lineColor: ODChartColor.actualTarget,
        fillColor: ODChartColor.actualTarget,
        height: 8,
        width: 8,
        enabled: true,
      },
    });
  }

  // ===== SERIES 2-6: NGÀY SO SÁNH (LINES) =====
  const comparisons = [
    {
      id: ODActualSeriesOrder.compare_1,
      data: data.arrayValueActual1,
      name: data.actualSelectedDate1,
      color: ODChartColor.actualCompare1,
    },
    {
      id: ODActualSeriesOrder.compare_2,
      data: data.arrayValueActual2,
      name: data.actualSelectedDate2,
      color: ODChartColor.actualCompare2,
    },
    {
      id: ODActualSeriesOrder.compare_3,
      data: data.arrayValueActual3,
      name: data.actualSelectedDate3,
      color: ODChartColor.actualCompare3,
    },
    {
      id: ODActualSeriesOrder.compare_4,
      data: data.arrayValueActual4,
      name: data.actualSelectedDate4,
      color: ODChartColor.actualCompare4,
    },
    {
      id: ODActualSeriesOrder.compare_5,
      data: data.arrayValueActual5,
      name: data.actualSelectedDate5,
      color: ODChartColor.actualCompare5,
    },
  ];

  comparisons.forEach((comparison) => {
    // Chỉ thêm nếu có dữ liệu và có tên
    if (comparison.data && comparison.data.length > 0 && comparison.name) {
      series.push({
        id: comparison?.id,
        type: "line",
        name: comparison.name,
        color: comparison.color,
        data: comparison.data,
        visible: legendVisibility[comparison.id] ?? true,
        marker: {
          symbol: "circle",
          lineWidth: 2,
          lineColor: comparison.color,
          fillColor: comparison.color,
          height: 8,
          width: 8,
          enabled: true,
        },
      });
    }
  });

  return series;
};

export const getDefaultActualOptions = (): Highcharts.Options => ({
  credits: { enabled: false },
  chart: { height: 170 },
  title: { text: "" },
  series: [],
});
