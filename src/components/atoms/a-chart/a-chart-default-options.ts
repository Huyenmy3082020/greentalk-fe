import type Highcharts from "highcharts/highstock";

/**
 * Global Highcharts defaults aligned with legacy `highcharts.src.js` (v2.3.3).
 * Source blocks:
 * - `defaultOptions = { ... }` around line 1347
 * - `Axis.prototype.defaultOptions/defaultYAxisOptions` around line 6043
 * Chart-level options can override these values.
 */
export const getHighchartsLegacyDefaultOptions = (): Highcharts.Options => ({
  colors: [
    "#4572A7",
    "#AA4643",
    "#89A54E",
    "#80699B",
    "#3D96AE",
    "#DB843D",
    "#92A8CD",
    "#A47D7C",
    "#B5CA92",
  ],
  global: {
    useUTC: false,
  } as Highcharts.GlobalOptions,
  lang: {
    loading: "Loading...",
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
    borderColor: "#4572A7",
    borderRadius: 5,
    ignoreHiddenSeries: true,
    spacingTop: 10,
    spacingRight: 10,
    spacingBottom: 15,
    spacingLeft: 10,
    style: {
      fontFamily: '"Lucida Grande", "Lucida Sans Unicode", Verdana, Arial, Helvetica, sans-serif',
      fontSize: "12px",
    },
    backgroundColor: "#FFFFFF",
    plotBorderColor: "#C0C0C0",
    resetZoomButton: {
      theme: {
        zIndex: 20,
      },
      position: {
        align: "right",
        x: -10,
        y: 10,
      },
    },
  },
  title: {
    align: "center",
    y: 15,
    style: {
      color: "#3E576F",
      fontSize: "16px",
    },
  },
  subtitle: {
    align: "center",
    y: 30,
    style: {
      color: "#6D869F",
    },
  },
  legend: {
    shadow: false,
    borderWidth: 0,
    align: "right",
    verticalAlign: "top",
    layout: "horizontal",
    borderRadius: 0,
    itemHiddenStyle: {
      color: "#CCC",
    },
    itemCheckboxStyle: {
      position: "absolute",
      width: 13,
      height: 13,
    },
    symbolWidth: 16,
    symbolPadding: 0,
    x: 0,
    y: 0,
    itemStyle: { fontSize: "12px", color: "var(--color-slate-600)" },
    itemHoverStyle: {
      color: "#000",
    },
    navigation: {
      activeColor: "#3E576F",
      inactiveColor: "#CCC",
    },
    margin: 30,
    backgroundColor: "transparent",
    floating: false,
  },
  loading: {
    labelStyle: {
      fontWeight: "bold",
      position: "relative",
      top: "1em",
    },
    style: {
      position: "absolute",
      backgroundColor: "white",
      opacity: 0.5,
      textAlign: "center",
    },
  },
  tooltip: {
    enabled: true,
    shared: true,
    useHTML: true,
    backgroundColor: "transparent",
    borderWidth: 0,
    shadow: false,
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
    tickLength: 5,
    tickmarkPlacement: "between",
    tickPixelInterval: 100,
    tickPosition: "outside",
    tickWidth: 1,
    type: "linear",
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
      },
    },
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
      x: -8,
      y: 3,
      style: {
        color: "#666",
        fontSize: "11px",
      },
    },
    title: {
      rotation: 270,
      style: {
        color: "#6D869F",
        fontWeight: "bold",
      },
    },
    stackLabels: {
      enabled: false,
      style: {
        color: "#666",
        fontSize: "11px",
      },
    },
  },
  credits: {
    enabled: false,
  },
});
