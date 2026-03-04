import type { MGHistoryResponse } from "@/types";

export const TIMING_HOURLY = 30;

export const AI_Y_AXIS_OFFSET = 45;
export const PI_Y_AXIS_OFFSET = 45;
export const AI_CHART_HEIGHT = 560;
export const PI_CHART_HEIGHT = 560;
export const AI_CHART_HEIGHT_SPLIT = 280;
export const PI_CHART_HEIGHT_SPLIT = 280;
export const HISTORY_ALL_RANGE_EPSILON = 1000;
export const OPPOSITE_ARR = [false, true, false, true, false];

export const EMPTY_HISTORY_RESPONSE: MGHistoryResponse = {
  pointProperty: [],
  analogPointProperty: [],
  pulsePointProperty: [],
  analogDataHourly: [],
  analogDataDaily: [],
  analogDataMonthly: [],
  pulseDataHourly: [],
  pulseDataDaily: [],
  pulseDataMonthly: [],
};
