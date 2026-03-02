import { getHighchartsLegacyDefaultOptions } from "./a-chart-default-options";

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

  highcharts.setOptions(getHighchartsLegacyDefaultOptions());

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
