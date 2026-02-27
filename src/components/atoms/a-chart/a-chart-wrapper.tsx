"use client";

import HighchartsReact from "highcharts-react-official";
import React from "react";

import { getHighchartsLegacyDefaultOptions } from "./a-chart-default-options";

import type Highcharts from "highcharts";

type HighchartsInstance = NonNullable<HighchartsReact.Props["highcharts"]>;

type ChartGlobalBootstrap = HighchartsInstance & {
  __gtChartBootstrapped__?: boolean;
};

type NavigatorHandleSymbols = Highcharts.SVGRenderer["symbols"] & {
  navigatorHandleRounded?: (x: number, y: number, w: number, h: number) => Highcharts.SVGPathArray;
};

type AChartWrapperProps = {
  highcharts: HighchartsInstance;
  options: Highcharts.Options;
  chartRef?: React.Ref<HighchartsReact.RefObject | null>;
  constructorType?: HighchartsReact.Props["constructorType"];
  callback?: HighchartsReact.Props["callback"];
  allowChartUpdate?: boolean;
  immutable?: boolean;
  updateArgs?: HighchartsReact.Props["updateArgs"];
  containerProps?: HighchartsReact.Props["containerProps"];
  className?: string;
};

/**
 * Khởi tạo các thiết lập Highcharts dùng chung cho toàn bộ biểu đồ.
 * - time.useUTC: false để đồng bộ hiển thị local time như hệ thống cũ.
 * - navigatorHandleRounded: custom handle dùng cho navigator.
 */
const ensureChartBootstrap = (highcharts: HighchartsInstance) => {
  const chartGlobal = highcharts as ChartGlobalBootstrap;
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

export const AChartWrapper = ({
  highcharts,
  options,
  chartRef,
  constructorType,
  callback,
  allowChartUpdate,
  immutable,
  updateArgs,
  containerProps,
  className,
}: AChartWrapperProps) => {
  ensureChartBootstrap(highcharts);

  return (
    <div className={className}>
      <HighchartsReact
        highcharts={highcharts}
        options={options}
        ref={chartRef}
        constructorType={constructorType}
        callback={callback}
        allowChartUpdate={allowChartUpdate}
        immutable={immutable}
        updateArgs={updateArgs}
        containerProps={containerProps}
      />
    </div>
  );
};
