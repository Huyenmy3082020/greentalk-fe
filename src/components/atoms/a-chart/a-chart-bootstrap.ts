import type Highcharts from "highcharts";

export type HighchartsBootstrapInstance = {
  __gtChartBootstrapped__?: boolean;
  setOptions: (options: Highcharts.Options) => void;
  SVGRenderer: typeof Highcharts.SVGRenderer;
};

type NavigatorHandleSymbols = Highcharts.SVGRenderer["symbols"] & {
  navigatorHandleRounded?: (x: number, y: number, w: number, h: number) => Highcharts.SVGPathArray;
};

/**
 * Initialize shared Highcharts runtime defaults and custom symbols once per instance.
 */
export const ensureHighchartsBootstrap = (
  highcharts: HighchartsBootstrapInstance | null | undefined,
) => {
  if (!highcharts) return;

  const chartGlobal = highcharts as HighchartsBootstrapInstance;
  if (chartGlobal.__gtChartBootstrapped__) return;

  highcharts.setOptions({
    global: {
      useUTC: false,
    } as Highcharts.GlobalOptions,
    time: { useUTC: false } as Highcharts.TimeOptions,
    credits: { enabled: false },
    chart: {
      style: {
        fontFamily: '"Noto Sans JP", sans-serif',
        fontSize: "12px",
      },
    },
    legend: {
      enabled: false,
      shadow: false,
      borderWidth: 0,
      align: "right",
      verticalAlign: "top",
      layout: "horizontal",
      borderRadius: 0,
      symbolWidth: 16,
      symbolPadding: 0,
      x: 0,
      y: 0,
      itemStyle: { fontSize: "12px", color: "var(--color-slate-600)" },
      margin: 30,
      backgroundColor: "transparent",
      floating: false,
    },
    yAxis: {
      endOnTick: true,
      gridLineWidth: 1,
      tickPixelInterval: 72,
      showLastLabel: true,
      lineWidth: 0,
      maxPadding: 0.05,
      minPadding: 0.05,
      startOnTick: true,
      tickWidth: 0,
      labels: {
        align: "right",
        x: 0,
        y: 0,
        style: {
          fontSize: "12px",
        },
      },
    },
    xAxis: {
      endOnTick: false,
      gridLineColor: "#C0C0C0",
      lineColor: "var(--color-gray-200)",
      tickColor: "var(--color-gray-200)",
      lineWidth: 1,
      minPadding: 0.01,
      maxPadding: 0.01,
      minorGridLineColor: "#E0E0E0",
      minorGridLineWidth: 1,
      minorTickColor: "#A0A0A0",
      minorTickLength: 2,
      minorTickPosition: "outside",
      startOfWeek: 1,
      startOnTick: false,
      showFirstLabel: true,
      showLastLabel: true,
      tickLength: 5,
      tickmarkPlacement: "between",
      tickPixelInterval: 100,
      tickPosition: "outside",
      tickWidth: 1,
      type: "linear",
      crosshair: true,
      labels: {
        style: {
          color: "var(--color-slate-500)",
          fontSize: "12px",
        },
      },
      title: {
        align: "middle",
        style: {
          color: "#6D869F",
          fontWeight: "bold",
          fontSize: "12px",
        },
      },
      dateTimeLabelFormats: {
        millisecond: "%H:%M:%S.%L",
        second: "%H:%M:%S",
        minute: "%H:%M",
        hour: "%H:%M",
        day: "%e. %b",
        week: "%e. %b",
        month: "%b '%y",
        year: "%Y",
      },
    },
    tooltip: {
      enabled: true,
      shared: true,
      useHTML: true,
      backgroundColor: "transparent",
      borderWidth: 0,
      shadow: false,
      outside: true,
      split: false,
      animation: false,
      style: {
        position: "relative",
        top: "-100px",
        zIndex: 99999,
      },
    },
    navigator: {
      accessibility: {
        enabled: true,
      },
      adaptToUpdatedData: false,
      height: 18,
      margin: 8,
      series: {
        type: "areaspline",
        color: "var(--color-red-500)",
        fillColor: "var(--color-gray-200)",
        lineWidth: 0,
      },
      xAxis: {
        minPadding: 0,
        maxPadding: 0,
        startOnTick: false,
        endOnTick: false,
        showFirstLabel: true,
        showLastLabel: true,
        labels: {
          style: {
            fontSize: "12px",
            color: "hsl(var(--muted-foreground))",
          },
          overflow: "justify",
        },
      },

      handles: {
        backgroundColor: "var(--color-blue-500)",
        borderColor: "var(--color-blue-200)",
        symbols: ["navigatorHandleRounded", "navigatorHandleRounded"],
        height: 28,
      },
      outlineColor: "transparent",
      outlineWidth: 0,
      maskFill: "rgba(59,130,246,0.15)",
    },
    scrollbar: {
      buttonsEnabled: false,
      height: 8,
      margin: 8,
      barBorderWidth: 0,
      barBackgroundColor: "var(--color-gray-400)",
      barBorderRadius: 4,
      rifleColor: "transparent",
      trackBackgroundColor: "var(--color-gray-100)",
      trackBorderColor: "var(--color-gray-100)",
      trackBorderWidth: 0,
    },
  });

  const symbols = highcharts.SVGRenderer.prototype.symbols as NavigatorHandleSymbols;
  if (!symbols.navigatorHandleRounded) {
    symbols.navigatorHandleRounded = function navigatorHandleRounded(
      x: number,
      y: number,
      w: number,
      h: number,
    ) {
      const cx = x + w / 2;
      const circleRadius = w / 1.5;
      const stemWidth = Math.max(2, w * 0.25);
      const circleBottomY = y + circleRadius * 2;
      const stemBottomY = y + h;

      return [
        "M",
        cx,
        y,
        "A",
        circleRadius,
        circleRadius,
        0,
        1,
        1,
        cx,
        y + circleRadius * 2,
        "A",
        circleRadius,
        circleRadius,
        0,
        1,
        1,
        cx,
        y,
        "Z",
        "M",
        cx - stemWidth / 2,
        circleBottomY,
        "L",
        cx + stemWidth / 2,
        circleBottomY,
        "L",
        cx + stemWidth / 2,
        stemBottomY - 3,
        "L",
        cx - stemWidth / 2,
        stemBottomY - 3,
        "Z",
      ] as unknown as Highcharts.SVGPathArray;
    };
  }

  chartGlobal.__gtChartBootstrapped__ = true;
};
