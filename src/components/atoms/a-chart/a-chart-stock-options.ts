import type Highcharts from "highcharts/highstock";

export type AChartStockNavigatorOptionsProps = {
  height?: number;
  margin?: number;
  xAxisMinTickInterval?: number;
  maskFill?: string;
  labelColor?: string;
  seriesColor?: string;
  seriesFillColor?: string;
  seriesLineWidth?: number;
  seriesFillOpacity?: number;
  handleColor?: string;
  handleBorderColor?: string;
  handleHeight?: number;
  adaptToUpdatedData?: boolean;
  labelFormatter?: (value: number) => string;
  showFirstLabel?: boolean;
  showLastLabel?: boolean;
};

export type AChartStockScrollbarOptionsProps = {
  height?: number;
  margin?: number;
  barBackgroundColor?: string;
  barBorderRadius?: number;
  trackBackgroundColor?: string;
  trackBorderColor?: string;
};

export const getStockNavigatorOptions = ({
  height = 18,
  margin = 8,
  xAxisMinTickInterval = 5,
  maskFill = "rgba(59,130,246,0.15)",
  labelColor = "hsl(var(--muted-foreground))",
  seriesColor = "var(--color-red-500)",
  seriesFillColor = "var(--color-gray-200)",
  seriesLineWidth = 0,
  seriesFillOpacity,
  handleColor = "var(--color-blue-500)",
  handleBorderColor = "var(--color-blue-200)",
  handleHeight = 28,
  adaptToUpdatedData = false,
  labelFormatter,
  showFirstLabel = false,
  showLastLabel = false,
}: AChartStockNavigatorOptionsProps = {}): Highcharts.NavigatorOptions => ({
  enabled: true,
  accessibility: {
    enabled: true,
  },
  adaptToUpdatedData,
  height,
  margin,
  series: {
    type: "areaspline",
    color: seriesColor,
    fillColor: seriesFillColor,
    lineWidth: seriesLineWidth,
    fillOpacity: seriesFillOpacity,
  },
  xAxis: {
    minPadding: 0,
    maxPadding: 0,
    startOnTick: false,
    endOnTick: false,
    showFirstLabel: showFirstLabel,
    showLastLabel: showLastLabel,
    minTickInterval: xAxisMinTickInterval,
    labels: {
      style: {
        fontSize: "12px",
        color: labelColor,
      },
      overflow: "justify",
      formatter: labelFormatter
        ? function () {
            const value = this.value as number;
            return labelFormatter(value);
          }
        : undefined,
    },
  },
  handles: {
    backgroundColor: handleColor,
    borderColor: handleBorderColor,
    symbols: ["navigatorHandleRounded", "navigatorHandleRounded"],
    height: handleHeight,
  },
  outlineColor: "transparent",
  outlineWidth: 0,
  maskFill,
});

export const getStockScrollbarOptions = ({
  height = 8,
  margin = 8,
  barBackgroundColor = "var(--color-gray-400)",
  barBorderRadius = 4,
  trackBackgroundColor = "var(--color-gray-100)",
  trackBorderColor = "var(--color-gray-100)",
}: AChartStockScrollbarOptionsProps = {}): Highcharts.ScrollbarOptions => ({
  enabled: true,
  buttonsEnabled: false,
  barBorderWidth: 0,
  barBackgroundColor,
  barBorderRadius,
  rifleColor: "transparent",
  trackBackgroundColor,
  trackBorderColor,
  trackBorderWidth: 0,
  height,
  margin,
});
