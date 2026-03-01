import type Highcharts from "highcharts/highstock";
import "highcharts/modules/boost";

export const DEFAULT_CHART_OPTIONS: Highcharts.Options = {
  chart: {
    animation: false,
    spacingTop: 10,
    spacingBottom: 10,
    zooming: {
      mouseWheel: false,
    },
    style: {
      fontFamily: "Noto Sans JP",
      fontSize: "12px",
    },
  },
  boost: {
    enabled: true,
    allowForce: true,
    useGPUTranslations: true,
    seriesThreshold: 5,
  },
  credits: { enabled: false },
  navigator: { height: 20 },
  legend: { enabled: false },
  tooltip: {
    animation: false,
  },
  xAxis: {},
  plotOptions: {
    candlestick: { opacity: 0.5 },
    line: {
      marker: { symbol: "circle", radius: 4, enabled: true },
    },
    column: { stacking: "normal" },
    series: {
      dataGrouping: { enabled: false },
      animation: false,
    },
    flags: { showInNavigator: false },
  },
};

const chartOptionsCache = new WeakMap<object, Highcharts.Options>();

function getDefaultXAxisOptions(): Highcharts.XAxisOptions {
  const defaultXAxis = DEFAULT_CHART_OPTIONS.xAxis;
  if (Array.isArray(defaultXAxis)) {
    return defaultXAxis[0] ?? {};
  }
  return defaultXAxis ?? {};
}

function mergeXAxisOptions(xAxis: Highcharts.Options["xAxis"]): Highcharts.Options["xAxis"] {
  const defaultXAxis = getDefaultXAxisOptions();
  if (Array.isArray(xAxis)) {
    return xAxis.map((axis) => ({ ...defaultXAxis, ...axis }));
  }
  return { ...defaultXAxis, ...(xAxis ?? {}) };
}

function buildMergedChartOptions(chartOptions: Highcharts.Options): Highcharts.Options {
  const defaultPlotOptions = DEFAULT_CHART_OPTIONS.plotOptions ?? {};
  const inputPlotOptions = chartOptions.plotOptions ?? {};
  const defaultLine = (defaultPlotOptions.line ?? {}) as Highcharts.PlotLineOptions;
  const inputLine = (inputPlotOptions.line ?? {}) as Highcharts.PlotLineOptions;

  return {
    ...DEFAULT_CHART_OPTIONS,
    ...chartOptions,
    chart: {
      ...(DEFAULT_CHART_OPTIONS.chart ?? {}),
      ...(chartOptions.chart ?? {}),
    },
    boost: {
      ...(DEFAULT_CHART_OPTIONS.boost ?? {}),
      ...(chartOptions.boost ?? {}),
    },
    credits: {
      ...(DEFAULT_CHART_OPTIONS.credits ?? {}),
      ...(chartOptions.credits ?? {}),
    },
    navigator: {
      ...(DEFAULT_CHART_OPTIONS.navigator ?? {}),
      ...(chartOptions.navigator ?? {}),
    },
    legend: {
      ...(DEFAULT_CHART_OPTIONS.legend ?? {}),
      ...(chartOptions.legend ?? {}),
    },
    tooltip: {
      ...(DEFAULT_CHART_OPTIONS.tooltip ?? {}),
      ...(chartOptions.tooltip ?? {}),
    },
    xAxis: mergeXAxisOptions(chartOptions.xAxis),
    plotOptions: {
      ...defaultPlotOptions,
      ...inputPlotOptions,
      candlestick: {
        ...(defaultPlotOptions.candlestick ?? {}),
        ...(inputPlotOptions.candlestick ?? {}),
      },
      line: {
        ...defaultLine,
        ...inputLine,
        marker: {
          ...(defaultLine.marker ?? {}),
          ...(inputLine.marker ?? {}),
        },
      },
      column: {
        ...(defaultPlotOptions.column ?? {}),
        ...(inputPlotOptions.column ?? {}),
      },
      series: {
        ...(defaultPlotOptions.series ?? {}),
        ...(inputPlotOptions.series ?? {}),
      },
      flags: {
        ...(defaultPlotOptions.flags ?? {}),
        ...(inputPlotOptions.flags ?? {}),
      },
    },
  };
}

export function useChartOptions(chartOptions: Highcharts.Options): Highcharts.Options {
  const cacheKey = chartOptions as object;
  const cached = chartOptionsCache.get(cacheKey);
  if (cached) return cached;

  const merged = buildMergedChartOptions(chartOptions);
  chartOptionsCache.set(cacheKey, merged);
  return merged;
}
