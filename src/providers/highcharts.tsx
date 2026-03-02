import { getHighcharts, setHighcharts } from "@highcharts/react/Stock";
import HighchartsCore from "highcharts";
import HighchartsStock from "highcharts/highstock";
import React from "react";

import {
  ensureHighchartsBootstrap,
  type HighchartsBootstrapInstance,
} from "@/components/atoms/a-chart/a-chart-bootstrap";

type Props = {
  children: React.ReactNode;
};

let isHighchartsRuntimeInitialized = false;

/**
 * Bootstrap Highcharts runtime once for the whole app:
 * - Register legacy default options.
 * - Register custom navigator handle symbol.
 * - Unify @highcharts/react runtime instance with highstock import.
 */
const bootstrapHighchartsRuntime = () => {
  if (isHighchartsRuntimeInitialized) return;

  setHighcharts(HighchartsStock);

  ensureHighchartsBootstrap(HighchartsCore as unknown as HighchartsBootstrapInstance);
  ensureHighchartsBootstrap(HighchartsStock as unknown as HighchartsBootstrapInstance);
  ensureHighchartsBootstrap(getHighcharts() as unknown as HighchartsBootstrapInstance);

  isHighchartsRuntimeInitialized = true;
};

bootstrapHighchartsRuntime();

const HighchartsProvider = ({ children }: Props) => {
  return <>{children}</>;
};

export default HighchartsProvider;
