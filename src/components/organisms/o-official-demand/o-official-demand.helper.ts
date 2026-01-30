import type Highcharts from "highcharts";

import {
  ODActualSeriesOrder,
  ODChartColor,
  type ODActualChartSeries,
  type ODActualData,
  type ODAnticipationData,
  type ODActualLegendVisibility,
  type ODStatus,
} from "@/types";

const getCautionStyleMap = (caution: number) => {
  if (caution === 0) {
    return {
      background: "bg-blue-500",
      backgroundMessage: "bg-blue-50",
      border: "border-blue-500",
      color: "text-blue-500",
    };
  } else if (caution === 5) {
    return {
      background: "bg-red-500",
      backgroundMessage: "bg-red-50",
      border: "border-red-500",
      color: "text-red-500",
    };
  } else if (caution === 10) {
    return {
      background: "bg-gray-500",
      backgroundMessage: "bg-gray-50",
      border: "border-gray-500",
      color: "text-gray-500",
    };
  } else {
    return {
      background: "bg-yellow-500",
      backgroundMessage: "bg-yellow-50",
      border: "border-yellow-500",
      color: "text-yellow-500",
    };
  }
};

const getCautionMessage = (caution: number) => {
  return {
    0: "cautionMessage.0",
    1: "cautionMessage.1",
    2: "cautionMessage.2",
    3: "cautionMessage.3",
    4: "cautionMessage.4",
    5: "cautionMessage.5",
    7: "cautionMessage.7",
    10: "cautionMessage.10",
  }[caution];
};

export const getCautionStyle = (caution: number | null): ODStatus => {
  const value = caution ?? 0;
  return {
    caution: value,
    message: getCautionMessage(value) ?? "",
    ...getCautionStyleMap(value),
  };
};

export const getViewGraphAnticipation = (
  data?: ODAnticipationData | null,
): {
  categories: string[];
  series: Highcharts.SeriesOptionsType[];
} => {
  if (!data)
    return {
      categories: [],
      series: [],
    };
  const rate = parseFloat(data.rate) || 0;

  const rateData74: number[] = new Array(27).fill(0); // Array gives range 0-74%
  const rateData84: number[] = new Array(27).fill(0); // Array gives range 75-84%
  const rateData89: number[] = new Array(27).fill(0); // Array gives range 85-89%
  const rateData94: number[] = new Array(27).fill(0); // Array gives range 90-94%
  const rateData95: number[] = new Array(27).fill(0); // Array gives range 95-99%
  const rateXAxis: string[] = new Array(27).fill("");

  for (let i = 0; i < 27; i++) {
    rateXAxis[i] = "";
    rateData74[i] = 0;
    rateData84[i] = 0;
    rateData89[i] = 0;
    rateData94[i] = 0;
    rateData95[i] = 0;
  }

  // Only set labels for 3 positions
  rateXAxis[1] = "0%"; // Top position
  rateXAxis[13] = "50%"; // Middle position
  rateXAxis[25] = "100%"; // Last position

  // LOOP QUA 100 GIÁ TRỊ (0-99) - ĐẠI DIỆN CHO TỶ LỆ %
  for (let i = 0, j = 1; i < 100; i++, j++) {
    // CÔNG THỨC MAPPING: Mỗi 4% mapping vào 1 cột
    // i = 0,1,2,3 → mod = 1
    // i = 4,5,6,7 → mod = 2
    // ...
    // i = 96,97,98,99 → mod = 25
    const mod = parseInt(String(i / 4)) + 1;

    // CHỈ TÔ MÀU NẾU i < workRate
    if (i < rate) {
      // j bắt đầu từ 1, tăng dần đến 100

      if (j < 75) {
        // Khoảng 0-74%: --color-blue-200
        rateData74[mod] = 1;
        rateData84[mod] = 0;
      } else if (j >= 75 && j < 85) {
        // Khoảng 75-84%: --color-alarm-1
        rateData74[mod] = 0;
        rateData84[mod] = 1;
      } else if (j >= 85 && j < 90) {
        // Khoảng 85-89%: --color-alarm-2
        rateData84[mod] = 0;
        rateData89[mod] = 1;
      } else if (j >= 90 && j < 95) {
        // Khoảng 90-94%: --color-alarm-3
        rateData89[mod] = 0;
        rateData94[mod] = 1;
      } else if (j >= 95 && j < 100) {
        // Khoảng 95-99%: --color-alarm-4
        rateData94[mod] = 0;
        rateData95[mod] = 1;
      }
    }
  }

  const series: Highcharts.SeriesOptionsType[] = [
    {
      type: "column",
      name: "0-74%",
      color: ODChartColor.percent74,
      data: rateData74,
    },
    {
      type: "column",
      name: "75-84%",
      color: ODChartColor.percent84,
      data: rateData84,
    },
    {
      type: "column",
      name: "85-89%",
      color: ODChartColor.percent89,
      data: rateData89,
    },
    {
      type: "column",
      name: "90-94%",
      color: ODChartColor.percent94,
      data: rateData94,
    },
    {
      type: "column",
      name: "95-99%",
      color: ODChartColor.percent95,
      data: rateData95,
    },
  ];

  return {
    categories: rateXAxis,
    series,
  };
};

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

export const getDefaultLegendVisibility = (): ODActualLegendVisibility => ({
  [ODActualSeriesOrder.today]: true,
  [ODActualSeriesOrder.target]: true,
  [ODActualSeriesOrder.compare_1]: true,
  [ODActualSeriesOrder.compare_2]: true,
  [ODActualSeriesOrder.compare_3]: true,
  [ODActualSeriesOrder.compare_4]: true,
  [ODActualSeriesOrder.compare_5]: true,
});

export const getDefaultAnticipationOptions = (): Highcharts.Options => ({
  credits: { enabled: false },
  chart: {
    type: "column",
    height: 300,
  },
  title: { text: "" },
  series: [],
});

export const getDefaultActualOptions = (): Highcharts.Options => ({
  credits: { enabled: false },
  chart: { height: 170 },
  title: { text: "データなし" },
  series: [],
});
