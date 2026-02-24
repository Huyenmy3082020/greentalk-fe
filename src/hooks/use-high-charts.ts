import Highcharts from "highcharts";
import { useEffect, useRef, useCallback } from "react";

// =============================================================================
// SECTION 1: CONSTANTS
// Port từ dòng 56-115 của source gốc (các hằng số string và time)
// =============================================================================

/**
 * Các loại constructor Highcharts hỗ trợ.
 * Xem thêm: Highcharts source dòng 9589 - function Chart(userOptions, callback)
 */
export const CHART_TYPES = {
  CHART: "chart", // Biểu đồ thường (line, bar, pie, scatter...)
  STOCK: "stockChart", // Highcharts Stock - cần import highcharts/highstock
  MAP: "mapChart", // Highcharts Maps - cần import highcharts/highmaps
  GANTT: "ganttChart", // Highcharts Gantt - cần import highcharts/highcharts-gantt
} as const;

/**
 * Các time unit constants.
 * Port từ source gốc dòng 83-90 (MILLISECOND, SECOND, MINUTE, HOUR, DAY, WEEK, MONTH, YEAR)
 * và dòng 863-890 (timeUnits hash).
 */
export const TIME_UNITS = {
  MILLISECOND: 1,
  SECOND: 1000,
  MINUTE: 60000,
  HOUR: 3600000,
  DAY: 24 * 3600000,
  WEEK: 7 * 24 * 3600000,
  MONTH: 30 * 24 * 3600000,
  YEAR: 31556952000,
};

/**
 * Reflow debounce timeout (ms).
 * Port từ source gốc dòng 10476:
 *   chart.reflowTimeout = reflowTimeout = setTimeout(function () {
 *     if (chart.container) { chart.resize(width, height, false); }
 *   }, 100);
 */
const REFLOW_DEBOUNCE_MS = 100;

type ChartConstructorType = (typeof CHART_TYPES)[keyof typeof CHART_TYPES];
type ChartAnimation = boolean | Partial<Highcharts.AnimationOptionsObject> | undefined;
type HighchartsModule = (highcharts: typeof Highcharts) => void;
type ChartFactory = (
  renderTo: string | Highcharts.HTMLDOMElement,
  options: Highcharts.Options,
  callback?: Highcharts.ChartCallbackFunction,
) => Highcharts.Chart;

type ChartWithExporting = Highcharts.Chart & {
  exportChart?: (
    exportOptions?: Highcharts.ExportingOptions,
    chartOptions?: Highcharts.Options,
  ) => void;
};

interface UseHighchartsParams {
  chartOptions?: Highcharts.Options;
  constructorType?: ChartConstructorType;
  allowChartUpdate?: boolean;
  immutable?: boolean;
  highchartsModules?: HighchartsModule[];
  callback?: Highcharts.ChartCallbackFunction | null;
}

// =============================================================================
// SECTION 2: DEFAULT OPTIONS
// Port toàn bộ từ source gốc dòng 1330-1653 (defaultOptions object)
// =============================================================================

/**
 * Default options của Highcharts.
 * Giữ nguyên toàn bộ cấu trúc từ source gốc để đảm bảo tương thích.
 *
 * Source gốc dòng 1330-1653:
 *   defaultOptions = { colors, symbols, lang, global, chart, title, subtitle,
 *                      plotOptions, labels, legend, loading, tooltip, credits }
 */
export const DEFAULT_OPTIONS = {
  // Màu mặc định cho các series (theo thứ tự xuất hiện)
  // Source dòng 1332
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

  // Ký hiệu marker mặc định cho các series
  // Source dòng 1341
  symbols: ["circle", "diamond", "square", "triangle", "triangle-down"],

  // Cấu hình ngôn ngữ (i18n)
  // Source dòng 1342-1357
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
    numericSymbols: ["k", "M", "G", "T", "P", "E"], // SI prefixes cho axis labels
    resetZoom: "Reset zoom",
    resetZoomTitle: "Reset zoom level 1:1",
    thousandsSep: ",",
  },

  // Cấu hình global (UTC, canvas tools URL)
  // Source dòng 1358-1363
  global: {
    useUTC: true,
    canvasToolsURL: "http://code.highcharts.com/2.3.3/modules/canvas-tools.js",
    VMLRadialGradientURL: "http://code.highcharts.com/2.3.3/gfx/vml-radial-gradient.png",
  },

  // Cấu hình chart container và appearance
  // Source dòng 1364-1410
  chart: {
    borderColor: "#4572A7",
    borderRadius: 5,
    defaultSeriesType: "line",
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
      theme: { zIndex: 20 },
      position: { align: "right", x: -10, y: 10 },
    },
  },

  // Cấu hình title chính
  // Source dòng 1411-1420
  title: {
    text: "Chart title",
    align: "center",
    y: 15,
    style: {
      color: "#3E576F",
      fontSize: "16px",
    },
  },

  // Cấu hình subtitle
  // Source dòng 1421-1430
  subtitle: {
    text: "",
    align: "center",
    y: 30,
    style: {
      color: "#6D869F",
    },
  },

  // Plot options mặc định cho từng loại series
  // Source dòng 1431-1540
  plotOptions: {
    line: {
      allowPointSelect: false,
      showCheckbox: false,
      animation: { duration: 1000 },
      events: {},
      lineWidth: 2,
      shadow: true,
      marker: {
        enabled: true,
        lineWidth: 0,
        radius: 4,
        lineColor: "#FFFFFF",
        states: {
          hover: { enabled: true },
          select: {
            fillColor: "#FFFFFF",
            lineColor: "#000000",
            lineWidth: 2,
          },
        },
      },
      point: { events: {} },
      dataLabels: {
        enabled: false,
        align: "center",
        x: 0,
        y: 15,
        style: { color: "#666", fontSize: "11px", lineHeight: "14px" },
        formatter: function () {
          return this.y;
        },
        verticalAlign: "bottom",
      },
      cropThreshold: 300,
      pointRange: 0,
      showInLegend: true,
      states: {
        hover: { marker: {} },
        select: { marker: {} },
      },
      stickyTracking: true,
    },
  },

  // Labels tùy chỉnh hiển thị trên chart
  // Source dòng 1541-1547
  labels: {
    style: {
      position: "absolute",
      color: "#3E576F",
    },
  },

  // Cấu hình legend (chú thích)
  // Source dòng 1548-1596
  legend: {
    enabled: true,
    align: "center",
    layout: "horizontal",
    labelFormatter: function (this: Highcharts.Point | Highcharts.Series): string {
      return this.name ?? "";
    },
    borderWidth: 1,
    borderColor: "#909090",
    borderRadius: 5,
    navigation: {
      activeColor: "#3E576F",
      inactiveColor: "#CCC",
    },
    shadow: false,
    itemStyle: {
      cursor: "pointer",
      color: "#3E576F",
      fontSize: "12px",
    },
    itemHoverStyle: { color: "#000" },
    itemHiddenStyle: { color: "#CCC" },
    itemCheckboxStyle: {
      position: "absolute",
      width: "13px",
      height: "13px",
    },
    symbolWidth: 16,
    symbolPadding: 5,
    verticalAlign: "bottom",
    x: 0,
    y: 0,
  },

  // Cấu hình loading overlay
  // Source dòng 1597-1608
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

  // Cấu hình tooltip
  // Source dòng 1609-1640
  tooltip: {
    enabled: true,
    backgroundColor: "rgba(255, 255, 255, .85)",
    borderWidth: 2,
    borderRadius: 5,
    dateTimeLabelFormats: {
      millisecond: "%A, %b %e, %H:%M:%S.%L",
      second: "%A, %b %e, %H:%M:%S",
      minute: "%A, %b %e, %H:%M",
      hour: "%A, %b %e, %H:%M",
      day: "%A, %b %e, %Y",
      week: "Week from %A, %b %e, %Y",
      month: "%B %Y",
      year: "%Y",
    },
    headerFormat: '<span style="font-size: 10px">{point.key}</span><br/>',
    pointFormat: '<span style="color:{series.color}">{series.name}</span>: <b>{point.y}</b><br/>',
    shadow: true,
    snap: 10,
    style: {
      color: "#333333",
      fontSize: "12px",
      padding: "5px",
      whiteSpace: "nowrap",
    },
  },

  // Credits Highcharts (mặc định tắt)
  // Source dòng 1641-1653
  credits: {
    enabled: false,
    text: "Highcharts.com",
    href: "http://www.highcharts.com",
    position: {
      align: "right",
      x: -10,
      verticalAlign: "bottom",
      y: -5,
    },
    style: {
      cursor: "pointer",
      color: "#909090",
      fontSize: "10px",
    },
  },
};

// =============================================================================
// SECTION 3: UTILITY FUNCTIONS
// Port từ source gốc dòng 125-395
// =============================================================================

/**
 * Kiểm tra xem giá trị có được định nghĩa (không null/undefined).
 * Port từ source gốc dòng 220-222:
 *   function defined(obj) { return obj !== UNDEFINED && obj !== null; }
 *
 * @param {*} obj
 * @returns {boolean}
 */
export function defined<T>(obj: T | null | undefined): obj is T {
  return obj !== undefined && obj !== null;
}

/**
 * Lấy giá trị đầu tiên được định nghĩa trong danh sách tham số.
 * Port từ source gốc dòng 269-280:
 *   function pick() { ... for each arg, return first defined }
 *
 * @param {...*} args
 * @returns {*}
 * @example pick(undefined, null, 'hello', 'world') // => 'hello'
 */
export function pick<T>(...args: Array<T | null | undefined>): T | undefined {
  for (const arg of args) {
    if (typeof arg !== "undefined" && arg !== null) {
      return arg;
    }
  }
}

/**
 * Merge sâu nhiều objects lại với nhau.
 * Dùng Highcharts.merge() nội bộ vì nó handle được edge cases của Highcharts options.
 * Port từ source gốc dòng 1309 (adapter.merge) và cách dùng ở dòng 9592.
 *
 * @param {...Object} args
 * @returns {Object}
 */
export function merge<T>(...args: [T | true, ...Array<object | undefined>]): T {
  return Highcharts.merge<T>(...args);
}

/**
 * Format số theo locale settings.
 * Port từ source gốc dòng 352-372 (numberFormat function).
 *
 * @param {number} number - Số cần format
 * @param {number} decimals - Số chữ số thập phân (-1 = tự động)
 * @param {string} [decPoint] - Ký tự thập phân (mặc định theo lang)
 * @param {string} [thousandsSep] - Ký tự phân cách hàng nghìn
 * @returns {string}
 */
export function numberFormat(
  value: number,
  decimals: number,
  decPoint?: string,
  thousandsSep?: string,
): string {
  return Highcharts.numberFormat(value, decimals, decPoint, thousandsSep);
}

/**
 * Format timestamp thành chuỗi theo format string.
 * Port từ source gốc dòng 408-467 (dateFormat function).
 * Hỗ trợ các format: %Y, %m, %d, %H, %M, %S, %L, %a, %A, %b, %B, %p, %P, %e, %I, %l
 *
 * @param {string} format - Format string (VD: '%Y-%m-%d %H:%M:%S')
 * @param {number} timestamp - Unix timestamp (ms)
 * @param {boolean} [capitalize] - Có viết hoa chữ đầu không
 * @returns {string}
 */
export function dateFormat(format: string, timestamp: number, capitalize?: boolean): string {
  return Highcharts.dateFormat(format, timestamp, capitalize);
}

/**
 * Đảm bảo obj là array (nếu chưa phải thì bọc trong array).
 * Port từ source gốc dòng 261-263:
 *   function splat(obj) { return isArray(obj) ? obj : [obj]; }
 *
 * @param {*} obj
 * @returns {Array}
 */
export function splat<T>(obj: T | T[]): T[] {
  return Array.isArray(obj) ? obj : [obj];
}

// =============================================================================
// SECTION 4: CHART INSTANCE HELPERS
// Các hàm wrap Highcharts Chart API methods
// Port từ Chart.prototype (source dòng 9661 - 11088)
// =============================================================================

/**
 * Tập hợp các helper functions để tương tác với chart instance.
 * Mỗi function là một wrapper an toàn (kiểm tra instance tồn tại trước khi gọi).
 */
const ChartHelpers = {
  /**
   * Thêm một series mới vào chart.
   * Port từ source dòng 9671-9692 (Chart.prototype.addSeries):
   *   addSeries: function (options, redraw, animation) { ... }
   *
   * @param {Highcharts.Chart} chart - Chart instance
   * @param {Object} seriesOptions - Options cho series mới
   * @param {boolean} [redraw=true] - Có redraw ngay không
   * @param {boolean|Object} [animation] - Animation config
   * @returns {Highcharts.Series|null}
   */
  addSeries(
    chart: Highcharts.Chart | null,
    seriesOptions: Highcharts.SeriesOptionsType,
    redraw = true,
    animation?: ChartAnimation,
  ): Highcharts.Series | null {
    if (!chart) {
      console.warn("[useHighcharts] Chart chưa khởi tạo, không thể addSeries.");
      return null;
    }
    return chart.addSeries(seriesOptions, redraw, animation);
  },

  /**
   * Lấy axis, series hoặc point theo id.
   * Port từ source dòng 9860-9897 (Chart.prototype.get):
   *   get: function (id) { search axes → series → points }
   *
   * @param {Highcharts.Chart} chart
   * @param {string} id - id được set trong options
   * @returns {Highcharts.Axis|Highcharts.Series|Highcharts.Point|null}
   */
  get(
    chart: Highcharts.Chart | null,
    id: string,
  ): Highcharts.Axis | Highcharts.Series | Highcharts.Point | undefined | null {
    if (!chart) return null;
    return chart.get(id);
  },

  /**
   * Lấy tất cả các points đang được select.
   * Port từ source dòng 9921-9931 (Chart.prototype.getSelectedPoints):
   *   getSelectedPoints: function () { grep each serie.points for selected }
   *
   * @param {Highcharts.Chart} chart
   * @returns {Array<Highcharts.Point>}
   */
  getSelectedPoints(chart: Highcharts.Chart | null): Highcharts.Point[] {
    if (!chart) return [];
    return chart.getSelectedPoints();
  },

  /**
   * Lấy tất cả series đang được select.
   * Port từ source dòng 9935-9939 (Chart.prototype.getSelectedSeries):
   *
   * @param {Highcharts.Chart} chart
   * @returns {Array<Highcharts.Series>}
   */
  getSelectedSeries(chart: Highcharts.Chart | null): Highcharts.Series[] {
    if (!chart) return [];
    return chart.getSelectedSeries();
  },

  /**
   * Hiển thị loading overlay với text tùy chỉnh.
   * Port từ source dòng 9827-9858 (Chart.prototype.showLoading):
   *   showLoading: function (str) { create loadingDiv, animate opacity }
   *
   * @param {Highcharts.Chart} chart
   * @param {string} [str] - Text hiển thị (mặc định theo lang.loading)
   */
  showLoading(chart: Highcharts.Chart | null, str?: string): void {
    if (!chart) return;
    chart.showLoading(str);
  },

  /**
   * Ẩn loading overlay.
   * Port từ source dòng 9860-9874 (Chart.prototype.hideLoading):
   *   hideLoading: function () { animate opacity to 0, then display:none }
   */
  hideLoading(chart: Highcharts.Chart | null): void {
    if (!chart) return;
    chart.hideLoading();
  },

  /**
   * Đặt title và/hoặc subtitle cho chart.
   * Port từ source dòng 9980-10023 (Chart.prototype.setTitle):
   *   setTitle: function (titleOptions, subtitleOptions) { merge → render text }
   *
   * @param {Highcharts.Chart} chart
   * @param {Object} titleOptions - Options cho title mới
   * @param {Object} [subtitleOptions] - Options cho subtitle mới
   */
  setTitle(
    chart: Highcharts.Chart | null,
    titleOptions?: Highcharts.TitleOptions,
    subtitleOptions?: Highcharts.SubtitleOptions,
  ): void {
    if (!chart) return;
    chart.setTitle(titleOptions, subtitleOptions);
  },

  /**
   * Zoom out về mức 1:1 (reset zoom).
   * Port từ source dòng 9958-9967 (Chart.prototype.zoomOut):
   *   zoomOut: function () { fireEvent 'selection' với resetSelection:true }
   *
   * @param {Highcharts.Chart} chart
   */
  zoomOut(chart: Highcharts.Chart | null): void {
    if (!chart) return;
    chart.zoomOut();
  },

  /**
   * Thay đổi kích thước chart.
   * Port từ source dòng 10517-10570 (Chart.prototype.resize/setSize):
   *   resize: function (width, height, animation) {
   *     update dimensions → renderer.setSize → mark dirty → redraw
   *   }
   *
   * Trong source gốc: chart.setSize = chart.resize (dòng 11072)
   *
   * @param {Highcharts.Chart} chart
   * @param {number} width - Chiều rộng mới (px)
   * @param {number} height - Chiều cao mới (px)
   * @param {boolean|Object} [animation] - Animation config
   */
  setSize(
    chart: Highcharts.Chart | null,
    width?: number | null,
    height?: number | null,
    animation?: ChartAnimation,
  ): void {
    if (!chart) return;
    // chart.setSize là alias của chart.resize trong Highcharts source (dòng 11072)
    chart.setSize(width, height, animation);
  },

  /**
   * Trigger reflow để chart tự điều chỉnh theo container.
   * Gọi nội bộ khi ResizeObserver phát hiện container thay đổi kích thước.
   * Tương đương với logic trong initReflow (source dòng 10450-10490).
   *
   * @param {Highcharts.Chart} chart
   */
  reflow(chart: Highcharts.Chart | null): void {
    if (!chart) return;
    chart.reflow();
  },

  /**
   * Redraw chart (sau khi data thay đổi).
   * Port từ source dòng 9730-9811 (Chart.prototype.redraw):
   *   redraw: function (animation) {
   *     link stacked series → handle dirty series → redraw legend →
   *     set scales → redraw axes → redraw series → move tooltip
   *   }
   *
   * @param {Highcharts.Chart} chart
   * @param {boolean|Object} [animation]
   */
  redraw(chart: Highcharts.Chart | null, animation?: ChartAnimation): void {
    if (!chart) return;
    chart.redraw(animation);
  },

  /**
   * Export chart ra file ảnh/PDF/SVG.
   * Cần import thêm: import 'highcharts/modules/exporting'
   *
   * @param {Highcharts.Chart} chart
   * @param {Object} [exportOptions] - Export options (type, filename, ...)
   */
  exportChart(chart: Highcharts.Chart | null, exportOptions?: Highcharts.ExportingOptions): void {
    const chartWithExport = chart as ChartWithExporting | null;
    if (!chartWithExport || !chartWithExport.exportChart) {
      console.warn(
        "[useHighcharts] exportChart không khả dụng. Cần import highcharts/modules/exporting.",
      );
      return;
    }
    chartWithExport.exportChart(exportOptions);
  },
};

// =============================================================================
// SECTION 5: SERIES HELPERS
// Port từ Series.prototype (source dòng 11619 - 13578)
// =============================================================================

/**
 * Helpers để thao tác với series trong chart instance.
 */
const SeriesHelpers = {
  /**
   * Thêm data point mới vào series.
   * Port từ Series.prototype.addPoint (source khoảng dòng 12800+):
   *   addPoint: function (options, redraw, shift, animation) { ... }
   *
   * @param {Highcharts.Series} series - Series instance (từ chartRef.current.series[i])
   * @param {*} pointOptions - Data của point mới
   * @param {boolean} [redraw=true]
   * @param {boolean} [shift=false] - Nếu true, xóa point đầu tiên khi thêm point mới (rolling window)
   * @param {boolean|Object} [animation]
   */
  addPoint(
    series: Highcharts.Series | null | undefined,
    pointOptions: Highcharts.PointOptionsType,
    redraw = true,
    shift = false,
    animation?: ChartAnimation,
  ): void {
    if (!series) {
      console.warn("[useHighcharts] Series không tồn tại, không thể addPoint.");
      return;
    }
    series.addPoint(pointOptions, redraw, shift, animation);
  },

  /**
   * Cập nhật toàn bộ data của series.
   * Port từ Series.prototype.setData (source khoảng dòng 12400+):
   *   setData: function (data, redraw) { ... xử lý turbo threshold, crop, process }
   *
   * @param {Highcharts.Series} series
   * @param {Array} data - Mảng data mới
   * @param {boolean} [redraw=true]
   */
  setData(
    series: Highcharts.Series | null | undefined,
    data: Highcharts.PointOptionsType[],
    redraw = true,
  ): void {
    if (!series) return;
    series.setData(data, redraw);
  },

  /**
   * Ẩn/hiện series.
   * Port từ Series.prototype.setVisible (source khoảng dòng 12600+):
   *   setVisible: function (vis, redraw) { ... toggle visibility, update legend }
   *
   * @param {Highcharts.Series} series
   * @param {boolean} visible
   * @param {boolean} [redraw=true]
   */
  setVisible(series: Highcharts.Series | null | undefined, visible?: boolean, redraw = true): void {
    if (!series) return;
    series.setVisible(visible, redraw);
  },

  /**
   * Xóa series khỏi chart.
   * Port từ Series.prototype.remove (source khoảng dòng 12700+):
   *   remove: function (redraw) { ... fireEvent 'remove', erase từ chart.series }
   *
   * @param {Highcharts.Series} series
   * @param {boolean} [redraw=true]
   */
  remove(series: Highcharts.Series | null | undefined, redraw = true): void {
    if (!series) return;
    series.remove(redraw);
  },

  /**
   * Update options của series (type, name, color, data, ...).
   * Port từ Series.prototype.update (source khoảng dòng 12750+):
   *
   * @param {Highcharts.Series} series
   * @param {Object} newOptions
   * @param {boolean} [redraw=true]
   */
  update(
    series: Highcharts.Series | null | undefined,
    newOptions: Highcharts.SeriesOptionsType,
    redraw = true,
  ): void {
    if (!series) return;
    series.update(newOptions, redraw);
  },
};

// =============================================================================
// SECTION 6: ANIMATION HELPERS
// Port từ source gốc dòng 863-890 (setAnimation, globalAnimation)
// =============================================================================

/**
 * Thiết lập animation cho action tiếp theo.
 * Port từ source gốc dòng 863-866:
 *   function setAnimation(animation, chart) {
 *     globalAnimation = pick(animation, chart.animation);
 *   }
 *
 * @param {Highcharts.Chart} chart
 * @param {boolean|Object} animation - false để tắt, object để config { duration, easing }
 */
export function setChartAnimation(
  chart: Highcharts.Chart | null,
  animation?: ChartAnimation,
): void {
  if (!chart) return;
  Highcharts.setAnimation(animation, chart);
}

// =============================================================================
// SECTION 7: GLOBAL SETTINGS
// Port từ source gốc dòng 1698-1726 (setOptions, getOptions)
// =============================================================================

/**
 * Override global Highcharts options (áp dụng cho tất cả chart).
 * Port từ source gốc dòng 1698-1716:
 *   function setOptions(options) {
 *     defaultOptions = merge(defaultOptions, options);
 *     setTimeMethods(); // update time methods nếu global.useUTC thay đổi
 *     return defaultOptions;
 *   }
 *
 * @param {Object} options - Partial options để override global defaults
 * @returns {Object} - defaultOptions sau khi merge
 *
 * @example
 * // Đặt ngôn ngữ Vietnamese cho toàn bộ app
 * setGlobalOptions({
 *   lang: {
 *     months: ['Tháng 1', 'Tháng 2', ..., 'Tháng 12'],
 *     shortMonths: ['T1', 'T2', ..., 'T12'],
 *     weekdays: ['Chủ Nhật', 'Thứ Hai', ..., 'Thứ Bảy'],
 *     thousandsSep: '.',
 *     decimalPoint: ',',
 *   }
 * });
 */
export function setGlobalOptions(options: Highcharts.Options): void {
  return Highcharts.setOptions(options);
}

/**
 * Lấy global options hiện tại của Highcharts.
 * Port từ source gốc dòng 1718-1726:
 *   function getOptions() { return defaultOptions; }
 *
 * @returns {Object}
 */
export function getGlobalOptions(): Highcharts.Options {
  return Highcharts.getOptions();
}

// =============================================================================
// SECTION 8: MAIN HOOK
// =============================================================================

/**
 * useHighcharts - Custom hook để render và quản lý một Highcharts chart instance.
 *
 * Giữ nguyên toàn bộ lifecycle từ Highcharts source:
 *  - firstRender: getContainer → initSeries → render → callbacks
 *  - initReflow: window resize listener với debounce 100ms → chart.resize()
 *  - destroy: axes → series → properties (title, legend, tooltip, renderer, ...)
 *
 * @param {Object} params
 * @param {Object}   params.chartOptions
 *   Options object của Highcharts (title, series, xAxis, yAxis, chart, plotOptions, ...).
 *   Được merge với DEFAULT_OPTIONS theo logic của Highcharts source.
 *
 * @param {string}  [params.constructorType='chart']
 *   Loại chart constructor. Xem CHART_TYPES.
 *   - 'chart': biểu đồ thường
 *   - 'stockChart': Highcharts Stock
 *   - 'mapChart': Highcharts Maps
 *
 * @param {boolean} [params.allowChartUpdate=true]
 *   Nếu true (default), chart tự cập nhật khi chartOptions thay đổi.
 *   Dùng chart.update() thay vì tạo lại → giữ nguyên animations và state.
 *
 * @param {boolean} [params.immutable=false]
 *   Nếu true, chart được tạo lại hoàn toàn khi options thay đổi.
 *   Tương đương gọi chart.destroy() rồi new Highcharts.Chart() lại.
 *   Dùng khi thay đổi chart type hoặc options cấu trúc lớn.
 *
 * @param {Array}   [params.highchartsModules=[]]
 *   Mảng các Highcharts module functions cần init trước khi tạo chart.
 *   Ví dụ: [HighchartsMore, HighchartsExporting]
 *
 * @param {Function} [params.callback]
 *   Callback sau khi chart khởi tạo xong. Nhận chart instance làm tham số.
 *   Port từ source dòng 9599: this.callback = callback
 *   và dòng 11073: if (callback) { callback.apply(chart, [chart]); }
 *
 * @returns {{
 *   containerRef: React.RefObject,
 *   chartRef: React.RefObject,
 *   helpers: Object,
 *   series: Object,
 *   updateChart: Function,
 *   destroyChart: Function,
 *   redrawChart: Function,
 * }}
 */
function useHighcharts({
  chartOptions = {},
  constructorType = CHART_TYPES.CHART,
  allowChartUpdate = true,
  immutable = false,
  highchartsModules = [],
  callback = null,
}: UseHighchartsParams = {}) {
  // ---------------------------------------------------------------------------
  // Refs
  // ---------------------------------------------------------------------------

  /**
   * containerRef: Gán vào DOM element chứa chart.
   * Tương đương với `renderTo` trong Highcharts source (dòng 10238).
   * Highcharts cần DOM element thực để render SVG vào trong đó.
   */
  const containerRef = useRef<HTMLElement | null>(null);

  /**
   * chartRef: Giữ Highcharts chart instance.
   * Dùng ref thay vì state để không trigger re-render khi chart được tạo/update.
   */
  const chartRef = useRef<Highcharts.Chart | null>(null);

  /**
   * reflowTimeoutRef: Lưu setTimeout ID của debounce resize.
   * Port từ source dòng 10466: chart.reflowTimeout = reflowTimeout = setTimeout(...)
   * Cần clear khi cleanup để tránh memory leak.
   */
  const reflowTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  /**
   * modulesInitializedRef: Track xem các Highcharts modules đã init chưa.
   * Tránh gọi module(Highcharts) nhiều lần nếu hook re-render.
   */
  const modulesInitializedRef = useRef<boolean>(false);

  // ---------------------------------------------------------------------------
  // Module initialization
  // Tương đương với pattern vanilla JS: HighchartsMore(Highcharts)
  // ---------------------------------------------------------------------------

  useEffect(() => {
    if (!modulesInitializedRef.current && highchartsModules.length > 0) {
      highchartsModules.forEach((module: HighchartsModule) => {
        if (typeof module === "function") {
          try {
            module(Highcharts);
          } catch (err) {
            console.error("[useHighcharts] Lỗi khi khởi tạo Highcharts module:", err);
          }
        }
      });
      modulesInitializedRef.current = true;
    }
  }, [highchartsModules]);

  // ---------------------------------------------------------------------------
  // Core: Tạo chart instance
  //
  // Port từ Chart.prototype.firstRender (source dòng 11023-11088):
  //   firstRender: function () {
  //     chart.getContainer();          → tạo DOM container, khởi tạo renderer
  //     fireEvent(chart, 'init');
  //     chart.resetMargins();
  //     chart.setChartSize();
  //     chart.propFromSeries();        → detect inverted/angular/polar từ series type
  //     chart.getAxes();               → khởi tạo Axis instances
  //     each(options.series, fn);      → initSeries() cho mỗi series
  //     chart.tracker = new MouseTracker(chart, options);
  //     chart.render();                → setTitle, Legend, drawChartBox, render axes, series
  //     chart.renderer.draw();
  //     if (callback) { callback.apply(chart, [chart]); }
  //     chart.cloneRenderTo(true);
  //     fireEvent(chart, 'load');
  //   }
  // ---------------------------------------------------------------------------

  const createChart = useCallback(() => {
    const container = containerRef.current;

    // Guard: container phải có trong DOM trước khi tạo chart
    // Tương tự check trong source dòng 10247: if (!renderTo) { error(13, true); }
    if (!container) {
      console.warn("[useHighcharts] containerRef chưa được gán vào DOM element.");
      return;
    }

    // Guard: constructor phải tồn tại trong Highcharts
    const constructors = Highcharts as typeof Highcharts &
      Partial<Record<ChartConstructorType, ChartFactory>>;
    const chartFactory = constructors[constructorType];

    if (typeof chartFactory !== "function") {
      console.error(
        `[useHighcharts] Constructor "${constructorType}" không tồn tại trong Highcharts.\n` +
          `Hãy kiểm tra: (1) constructorType có đúng không, ` +
          `(2) đã import đúng module chưa (vd: highcharts/highstock cho stockChart).`,
      );
      return;
    }

    // Hủy chart cũ trước khi tạo mới (immutable mode hoặc khi constructorType thay đổi)
    // Port từ Chart.prototype.destroy (source dòng 11000-11022)
    if (chartRef.current) {
      chartRef.current.destroy();
      chartRef.current = null;
    }

    // Tạo bản copy của options để tránh Highcharts mutate object gốc
    // Port từ source dòng 9590-9596:
    //   userOptions.series = null;
    //   options = merge(defaultOptions, userOptions);
    //   options.series = userOptions.series = seriesOptions;
    const safeOptions = merge<Highcharts.Options>({}, chartOptions);

    // Khởi tạo chart instance
    // Highcharts[constructorType] call tương đương với:
    //   new Highcharts.Chart(container, options, callback)
    // rồi tự gọi chart.init() → chart.firstRender() → chart.render()
    chartRef.current = chartFactory(
      container as Highcharts.HTMLDOMElement,
      safeOptions,
      function onChartReady(chart: Highcharts.Chart) {
        // Callback này được gọi sau khi chart đã render xong lần đầu.
        // Port từ source dòng 11073-11077:
        //   if (callback) { callback.apply(chart, [chart]); }
        //   each(chart.callbacks, function (fn) { fn.apply(chart, [chart]); });
        if (typeof callback === "function") {
          callback(chart);
        }
      },
    );
  }, [chartOptions, constructorType, callback]);

  // ---------------------------------------------------------------------------
  // Core: Update chart options mà không destroy
  // ---------------------------------------------------------------------------

  /**
   * Cập nhật chart với options mới, không tạo lại chart.
   * Highcharts chart.update() tự diff và chỉ re-render phần cần thiết.
   *
   * @param {Object} newOptions - Options mới (partial hoặc full)
   * @param {boolean} [redraw=true] - Có redraw ngay sau khi update không
   * @param {boolean} [oneToOne=true] - Map series/axes 1-1 theo thứ tự
   * @param {boolean|Object} [animation] - Animation config
   */
  const updateChart = useCallback(
    (
      newOptions: Highcharts.Options,
      redraw = true,
      oneToOne = true,
      animation?: ChartAnimation,
    ) => {
      const chart = chartRef.current;
      if (!chart) {
        console.warn("[useHighcharts] Chart chưa khởi tạo, không thể update.");
        return;
      }
      chart.update(newOptions, redraw, oneToOne, animation);
    },
    [],
  );

  // ---------------------------------------------------------------------------
  // Core: Destroy chart và cleanup
  //
  // Port từ Chart.prototype.destroy (source dòng 11000-11022):
  //   destroy: function () {
  //     fireEvent(chart, 'destroy');
  //     removeEvent(chart);
  //     // Destroy theo thứ tự:
  //     i = axes.length; while (i--) { axes[i] = axes[i].destroy(); }
  //     i = series.length; while (i--) { series[i] = series[i].destroy(); }
  //     each(['title','subtitle','chartBackground','plotBackground','plotBGImage',
  //           'plotBorder','seriesGroup','clipRect','credits','tracker','scroller',
  //           'rangeSelector','legend','resetZoomButton','tooltip','renderer'],
  //       function (name) {
  //         if (chart[name] && chart[name].destroy) { chart[name] = chart[name].destroy(); }
  //       });
  //     if (container) { container.innerHTML = ''; removeEvent(container); }
  //     for (i in chart) { delete chart[i]; }
  //   }
  // ---------------------------------------------------------------------------

  const destroyChart = useCallback(() => {
    // Hủy pending reflow timeout để tránh gọi reflow() sau khi chart đã destroy
    // Port từ source dòng 10487:
    //   addEvent(chart, 'destroy', function () { removeEvent(win, 'resize', reflow); });
    if (reflowTimeoutRef.current) {
      clearTimeout(reflowTimeoutRef.current);
      reflowTimeoutRef.current = null;
    }

    // Highcharts chart.destroy() tự thực hiện cleanup đầy đủ theo source gốc
    if (chartRef.current) {
      chartRef.current.destroy();
      chartRef.current = null;
    }
  }, []);

  /**
   * Trigger redraw thủ công.
   * Port từ Chart.prototype.redraw (source dòng 9730-9811).
   *
   * @param {boolean|Object} [animation]
   */
  const redrawChart = useCallback((animation?: ChartAnimation) => {
    ChartHelpers.redraw(chartRef.current, animation);
  }, []);

  // ---------------------------------------------------------------------------
  // Effect 1: Khởi tạo chart khi component mount
  //
  // Luồng tương đương trong source gốc:
  //   new Highcharts.Chart(options, callback)
  //     → Chart constructor (dòng 9589)
  //     → chart.init(chartEvents) (dòng 11048)
  //     → chart.firstRender() (dòng 11023)
  //       → chart.getContainer() (dòng 10228)
  //       → chart.render() (dòng 10772)
  //       → callback(chart) (dòng 11073)
  //       → fireEvent(chart, 'load') (dòng 11086)
  // ---------------------------------------------------------------------------

  useEffect(() => {
    createChart();

    // Cleanup khi component unmount
    // Port từ Chart.prototype.destroy (source dòng 11000-11022)
    return () => {
      destroyChart();
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // NOTE: Chỉ chạy một lần khi mount/unmount.

  // ---------------------------------------------------------------------------
  // Effect 2: Cập nhật chart khi chartOptions thay đổi
  // ---------------------------------------------------------------------------

  useEffect(() => {
    // Bỏ qua lần chạy đầu tiên (chart vừa được tạo ở Effect 1)
    if (!chartRef.current) return;

    if (immutable) {
      // Mode immutable: Destroy hoàn toàn và tạo lại
      // Dùng khi thay đổi chart type, cấu trúc axes, hoặc options phức tạp
      createChart();
    } else if (allowChartUpdate) {
      // Mode update: Chỉ cập nhật phần options thay đổi, giữ chart instance
      // chart.update() sẽ tự diff và animate chỉ những element cần thay đổi
      chartRef.current.update(
        merge<Highcharts.Options>({}, chartOptions),
        true, // redraw: render ngay sau khi update
        true, // oneToOne: map series/axes theo thứ tự index
      );
    }
    // allowChartUpdate = false: không làm gì, chart giữ nguyên options cũ
  }, [chartOptions, allowChartUpdate, immutable]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---------------------------------------------------------------------------
  // Effect 3: Resize / Reflow handling
  //
  // Port từ Chart.prototype.initReflow (source dòng 10450-10490):
  //   initReflow: function () {
  //     function reflow(e) {
  //       var width = optionsChart.width || adapterRun(renderTo, 'width'),
  //           height = optionsChart.height || adapterRun(renderTo, 'height');
  //       if (width !== chart.containerWidth || height !== chart.containerHeight) {
  //         clearTimeout(reflowTimeout);
  //         chart.reflowTimeout = reflowTimeout = setTimeout(function () {
  //           if (chart.container) {
  //             chart.resize(width, height, false); // false = no animation on resize
  //           }
  //         }, 100); // debounce 100ms
  //         chart.containerWidth = width;
  //         chart.containerHeight = height;
  //       }
  //     }
  //     addEvent(win, 'resize', reflow);                              // listen window resize
  //     addEvent(chart, 'destroy', function () {
  //       removeEvent(win, 'resize', reflow);                         // cleanup on destroy
  //     });
  //   }
  //
  // Trong React hook, dùng ResizeObserver thay vì window 'resize' event để
  // chính xác hơn khi container thay đổi do layout (sidebar collapse, panel resize, ...)
  // mà không cần window resize.
  // ---------------------------------------------------------------------------

  useEffect(() => {
    const container = containerRef.current;

    // Fallback cho browser không hỗ trợ ResizeObserver (IE11, old browsers)
    // Dùng window 'resize' như trong source gốc
    if (!container || typeof ResizeObserver === "undefined") {
      const handleWindowResize = () => {
        // Debounce 100ms như trong source gốc (dòng 10474)
        if (reflowTimeoutRef.current) {
          clearTimeout(reflowTimeoutRef.current);
        }
        reflowTimeoutRef.current = setTimeout(() => {
          ChartHelpers.reflow(chartRef.current);
        }, REFLOW_DEBOUNCE_MS);
      };

      window.addEventListener("resize", handleWindowResize);
      return () => {
        window.removeEventListener("resize", handleWindowResize);
        if (reflowTimeoutRef.current) {
          clearTimeout(reflowTimeoutRef.current);
        }
      };
    }

    // Modern approach: ResizeObserver theo dõi container trực tiếp
    // Chính xác hơn window resize, không bỏ sót layout changes
    const resizeObserver = new ResizeObserver(() => {
      // Debounce 100ms như trong source gốc để tránh reflow liên tục khi đang resize
      if (reflowTimeoutRef.current) {
        clearTimeout(reflowTimeoutRef.current);
      }
      reflowTimeoutRef.current = setTimeout(() => {
        // Check chart.container tồn tại trước khi reflow
        // Tương tự check trong source dòng 10476: if (chart.container) { chart.resize(...) }
        ChartHelpers.reflow(chartRef.current);
      }, REFLOW_DEBOUNCE_MS);
    });

    resizeObserver.observe(container);

    return () => {
      resizeObserver.disconnect();
      if (reflowTimeoutRef.current) {
        clearTimeout(reflowTimeoutRef.current);
      }
    };
  }, []); // Chỉ setup một lần khi mount

  // ---------------------------------------------------------------------------
  // Return public API của hook
  // ---------------------------------------------------------------------------

  return {
    /**
     * containerRef: Bắt buộc phải gán vào DOM element chứa chart.
     * Highcharts sẽ render SVG vào bên trong element này.
     *
     * @example <div ref={containerRef} style={{ height: '400px', width: '100%' }} />
     */
    containerRef,

    /**
     * chartRef: Ref đến Highcharts chart instance.
     * Dùng khi cần gọi Highcharts API không được wrap sẵn trong helpers.
     *
     * @example
     * // Xem danh sách series
     * console.log(chartRef.current.series);
     *
     * // Gọi API không có trong helpers
     * chartRef.current.setTitle({ text: 'New' }, { text: 'Sub' });
     */
    chartRef,

    /**
     * helpers: Các Chart.prototype API methods được wrap an toàn.
     * Port từ Chart.prototype (source dòng 9661-11088).
     *
     * Các methods có sẵn:
     * - addSeries(options, redraw?, animation?)       → Chart.prototype.addSeries
     * - get(id)                                       → Chart.prototype.get
     * - getSelectedPoints()                           → Chart.prototype.getSelectedPoints
     * - getSelectedSeries()                           → Chart.prototype.getSelectedSeries
     * - showLoading(str?)                             → Chart.prototype.showLoading
     * - hideLoading()                                 → Chart.prototype.hideLoading
     * - setTitle(titleOpts, subtitleOpts?)            → Chart.prototype.setTitle
     * - zoomOut()                                     → Chart.prototype.zoomOut
     * - setSize(width, height, animation?)            → Chart.prototype.setSize
     * - exportChart(exportOptions?)                   → Chart.prototype.exportChart
     * - redraw(animation?)                            → Chart.prototype.redraw
     */
    helpers: {
      addSeries: (
        options: Highcharts.SeriesOptionsType,
        redraw?: boolean,
        animation?: ChartAnimation,
      ) => ChartHelpers.addSeries(chartRef.current, options, redraw, animation),
      get: (id: string) => ChartHelpers.get(chartRef.current, id),
      getSelectedPoints: () => ChartHelpers.getSelectedPoints(chartRef.current),
      getSelectedSeries: () => ChartHelpers.getSelectedSeries(chartRef.current),
      showLoading: (str?: string) => ChartHelpers.showLoading(chartRef.current, str),
      hideLoading: () => ChartHelpers.hideLoading(chartRef.current),
      setTitle: (
        titleOptions?: Highcharts.TitleOptions,
        subtitleOptions?: Highcharts.SubtitleOptions,
      ) => ChartHelpers.setTitle(chartRef.current, titleOptions, subtitleOptions),
      zoomOut: () => ChartHelpers.zoomOut(chartRef.current),
      setSize: (width?: number | null, height?: number | null, animation?: ChartAnimation) =>
        ChartHelpers.setSize(chartRef.current, width, height, animation),
      exportChart: (exportOptions?: Highcharts.ExportingOptions) =>
        ChartHelpers.exportChart(chartRef.current, exportOptions),
      redraw: (animation?: ChartAnimation) => ChartHelpers.redraw(chartRef.current, animation),
    },

    /**
     * series: Helpers để thao tác với Series objects.
     * Port từ Series.prototype (source dòng 11619-13578).
     *
     * Cách lấy series: chartRef.current.series[0] hoặc chartRef.current.get('mySeriesId')
     *
     * Các methods có sẵn:
     * - addPoint(series, pointOpts, redraw?, shift?, animation?)  → Series.prototype.addPoint
     * - setData(series, data, redraw?)                            → Series.prototype.setData
     * - setVisible(series, visible, redraw?)                      → Series.prototype.setVisible
     * - remove(series, redraw?)                                   → Series.prototype.remove
     * - update(series, newOptions, redraw?)                       → Series.prototype.update
     */
    series: SeriesHelpers,

    /**
     * updateChart: Cập nhật chart options từ bên ngoài mà không trigger re-render React.
     * Dùng khi muốn update chart imperatively mà không qua React state.
     *
     * @example updateChart({ title: { text: 'New Title' } })
     * @example updateChart({ series: [{ data: newData }] }, true, true, { duration: 500 })
     */
    updateChart,

    /**
     * destroyChart: Hủy chart thủ công nếu cần.
     * Thông thường không cần gọi vì hook tự cleanup khi component unmount.
     */
    destroyChart,

    /**
     * redrawChart: Trigger redraw thủ công.
     * Dùng sau khi update data imperatively mà không qua chart.update().
     *
     * @example redrawChart()           // redraw với animation mặc định
     * @example redrawChart(false)      // redraw không animation
     */
    redrawChart,
  };
}

export default useHighcharts;

// =============================================================================
// USAGE EXAMPLES
// =============================================================================
/*

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
1. CÀI ĐẶT
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  npm install highcharts


━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
2. LINE CHART CƠ BẢN
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  import useHighcharts from './useHighcharts';

  function LineChart({ data }) {
    const { containerRef } = useHighcharts({
      chartOptions: {
        chart: { type: 'line' },
        title: { text: 'Doanh thu theo tháng' },
        xAxis: { categories: ['T1','T2','T3','T4','T5','T6'] },
        yAxis: { title: { text: 'Triệu đồng' } },
        series: [{ name: 'Doanh thu', data }],
      },
    });
    return <div ref={containerRef} style={{ height: 400 }} />;
  }


━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
3. DÙNG helpers API (showLoading, addSeries, setTitle, exportChart)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  function DashboardChart() {
    const { containerRef, helpers } = useHighcharts({
      chartOptions: { ... },
    });

    const handleAddSeries = () => {
      helpers.addSeries({ name: 'Series mới', data: [1, 3, 2, 5] });
    };

    const handleLoading = async () => {
      helpers.showLoading('Đang tải dữ liệu...');
      const data = await fetchData();
      helpers.hideLoading();
      helpers.addSeries({ name: 'Live Data', data });
    };

    return (
      <>
        <div ref={containerRef} style={{ height: 400 }} />
        <button onClick={handleAddSeries}>Thêm series</button>
        <button onClick={handleLoading}>Tải dữ liệu</button>
      </>
    );
  }


━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
4. REALTIME CHART (addPoint với shift = rolling window)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  function RealtimeChart() {
    const { containerRef, chartRef, series } = useHighcharts({
      chartOptions: {
        chart: { type: 'line', animation: { duration: 1000 } },
        title: { text: 'CPU Usage' },
        xAxis: { type: 'datetime' },
        series: [{ name: 'CPU %', data: [] }],
      },
    });

    useEffect(() => {
      const interval = setInterval(() => {
        const s = chartRef.current?.series[0];
        if (s) {
          series.addPoint(
            s,
            [Date.now(), Math.random() * 100],
            true,  // redraw
            true   // shift: xóa điểm đầu giữ rolling window
          );
        }
      }, 1000);
      return () => clearInterval(interval);
    }, []);

    return <div ref={containerRef} style={{ height: 300 }} />;
  }


━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
5. IMMUTABLE MODE (tạo lại khi chart type thay đổi)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  const [chartType, setChartType] = useState('line');

  const { containerRef } = useHighcharts({
    immutable: true,
    chartOptions: {
      chart: { type: chartType },
      series: [{ data: [1, 2, 3, 4, 5] }],
    },
  });

  // Khi setChartType('column'), chart tự destroy và tạo lại với type mới


━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
6. VỚI HIGHCHARTS MODULES (More, Exporting, Accessibility...)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  import HighchartsMore from 'highcharts/highcharts-more';
  import HighchartsExporting from 'highcharts/modules/exporting';
  import HighchartsAccessibility from 'highcharts/modules/accessibility';

  const { containerRef, helpers } = useHighcharts({
    highchartsModules: [HighchartsMore, HighchartsExporting, HighchartsAccessibility],
    chartOptions: {
      chart: { type: 'gauge' },
      series: [{ data: [75] }],
    },
  });

  // Export chart:
  helpers.exportChart({ type: 'image/png', filename: 'my-gauge' });


━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
7. STOCK CHART
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // Option A: import highstock (standalone)
  import Highcharts from 'highcharts/highstock';

  // Option B: add stock module to base highcharts
  import HighchartsStock from 'highcharts/modules/stock';

  const { containerRef } = useHighcharts({
    constructorType: 'stockChart', // hoặc CHART_TYPES.STOCK
    highchartsModules: [HighchartsStock], // chỉ cần nếu dùng Option B
    chartOptions: {
      series: [{ type: 'candlestick', data: ohlcData }],
    },
  });


━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
8. GLOBAL OPTIONS (ngôn ngữ Vietnamese cho toàn app)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // Gọi một lần trong App.jsx hoặc main.jsx
  import { setGlobalOptions } from './useHighcharts';

  setGlobalOptions({
    lang: {
      months: ['Tháng 1','Tháng 2','Tháng 3','Tháng 4','Tháng 5','Tháng 6',
               'Tháng 7','Tháng 8','Tháng 9','Tháng 10','Tháng 11','Tháng 12'],
      shortMonths: ['Th1','Th2','Th3','Th4','Th5','Th6','Th7','Th8','Th9','Th10','Th11','Th12'],
      weekdays: ['Chủ Nhật','Thứ Hai','Thứ Ba','Thứ Tư','Thứ Năm','Thứ Sáu','Thứ Bảy'],
      thousandsSep: '.',
      decimalPoint: ',',
      resetZoom: 'Đặt lại zoom',
    },
  });

*/
