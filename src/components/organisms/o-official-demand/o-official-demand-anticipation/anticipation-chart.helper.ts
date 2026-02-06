import { ODChartColor, type ODAnticipationData } from "@/types";

export const getDefaultAnticipationOptions = (): Highcharts.Options => ({
  credits: { enabled: false },
  chart: {
    type: "column",
    height: 300,
  },
  title: { text: "" },
  series: [],
});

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
  console.log("rateData74", rateData74);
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
