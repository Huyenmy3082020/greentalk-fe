import type Highcharts from "highcharts";

export type HighchartsBootstrapInstance = {
  __gtChartBootstrapped__?: boolean;
  setOptions: (options: Highcharts.Options) => void;
  SVGRenderer: typeof Highcharts.SVGRenderer;
};

type NavigatorHandleSymbols = Highcharts.SVGRenderer["symbols"] & {
  navigatorHandleRounded?: (x: number, y: number, w: number, h: number) => Highcharts.SVGPathArray;
};

const TOOLTIP_MIN_LEFT = 7;
const TOOLTIP_TOP_PADDING = 5;
const TOOLTIP_POINTER_LIFT = 6;
const TOOLTIP_DEFAULT_DISTANCE = 12;

/**
 * Shared tooltip positioner based on legacy Highcharts behavior:
 * prefer showing tooltip above the hover point/cursor and keep it inside plot bounds.
 */
const getGlobalTooltipPositioner = (): Highcharts.TooltipPositionerCallbackFunction => {
  return function globalTooltipPositioner(labelWidth, labelHeight, point) {
    const chart = this.chart;
    const plotLeft = chart.plotLeft;
    const plotTop = chart.plotTop;
    const plotWidth = chart.plotWidth;
    const plotHeight = chart.plotHeight;

    const pointer = chart.pointer as { chartX?: number; chartY?: number } | undefined;
    const pointerX = Number(pointer?.chartX);
    const pointerY = Number(pointer?.chartY);

    const pointX = Number.isFinite(pointerX)
      ? pointerX - plotLeft
      : Number.isFinite(point?.plotX)
        ? point.plotX
        : plotWidth / 2;
    const pointY = Number.isFinite(pointerY)
      ? pointerY - plotTop
      : Number.isFinite(point?.plotY)
        ? point.plotY
        : plotHeight / 2;

    const distance = Math.max(0, Number(this.options.distance ?? TOOLTIP_DEFAULT_DISTANCE));

    let x = pointX + plotLeft - labelWidth - distance;
    let y = pointY - labelHeight + plotTop + TOOLTIP_POINTER_LIFT;
    let alignedRight = false;

    if (x < TOOLTIP_MIN_LEFT) {
      x = plotLeft + Math.max(pointX, 0) + distance;
    }

    if (x + labelWidth > plotLeft + plotWidth) {
      x -= x + labelWidth - (plotLeft + plotWidth);
      y = pointY - labelHeight + plotTop - distance;
      alignedRight = true;
    }

    if (y < plotTop + TOOLTIP_TOP_PADDING) {
      y = plotTop + TOOLTIP_TOP_PADDING;
      if (alignedRight && pointY >= y - plotTop && pointY <= y - plotTop + labelHeight) {
        y = pointY + plotTop + distance;
      }
    }

    if (y + labelHeight > plotTop + plotHeight) {
      y = Math.max(plotTop, plotTop + plotHeight - labelHeight - distance);
    }

    // Prevent outside tooltips from extending the page and creating browser scrollbars.
    if (this.outside) {
      const doc = chart.container?.ownerDocument ?? document;
      const viewportWidth = doc.documentElement.clientWidth;
      const viewportHeight = doc.documentElement.clientHeight;
      const chartPosition = chart.pointer.getChartPosition();

      const viewportMinX = distance - chartPosition.left;
      const viewportMaxX = viewportWidth - labelWidth + distance - chartPosition.left;
      const viewportMinY = distance - chartPosition.top;
      const viewportMaxY = viewportHeight - labelHeight + distance - chartPosition.top;

      x = Math.max(viewportMinX, Math.min(viewportMaxX, x));
      y = Math.max(viewportMinY, Math.min(viewportMaxY, y));
    }

    return { x, y };
  };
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
    lang: {
      months: [
        "January",
        "February",
        "March",
        "April",
        "May",
        "June",
        "July",
        "August",
        "September",
        "October",
        "November",
        "December",
      ],
      shortMonths: [
        "Jan",
        "Feb",
        "Mar",
        "Apr",
        "May",
        "Jun",
        "Jul",
        "Aug",
        "Sep",
        "Oct",
        "Nov",
        "Dec",
      ],
      weekdays: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      decimalPoint: ".",
      thousandsSep: ",",
      numericSymbols: ["k", "M", "G", "T", "P", "E"],
      resetZoom: "Reset zoom",
      resetZoomTitle: "Reset zoom level 1:1",
    },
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
      ordinal: false,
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
      distance: TOOLTIP_DEFAULT_DISTANCE,
      positioner: getGlobalTooltipPositioner(),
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
        minTickInterval: 5,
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
