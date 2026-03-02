"use client";

import HighchartsReact from "highcharts-react-official";
import React from "react";

import { ensureHighchartsBootstrap, type HighchartsBootstrapInstance } from "./a-chart-bootstrap";

import type Highcharts from "highcharts";

type HighchartsInstance = NonNullable<HighchartsReact.Props["highcharts"]>;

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
  ensureHighchartsBootstrap(highcharts as unknown as HighchartsBootstrapInstance);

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
