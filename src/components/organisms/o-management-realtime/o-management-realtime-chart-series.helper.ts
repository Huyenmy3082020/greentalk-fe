import type { StockSeriesProps } from "@highcharts/react/Stock";
import type Highcharts from "highcharts/highstock";

type StockSeriesConfig = {
  key: string;
  type: StockSeriesProps["type"];
  data: StockSeriesProps["data"];
  options: StockSeriesProps["options"];
};

const FALLBACK_SERIES_TYPE: StockSeriesProps["type"] = "line";

const toSeriesType = (value: unknown): StockSeriesProps["type"] => {
  if (typeof value !== "string" || value.length === 0) {
    return FALLBACK_SERIES_TYPE;
  }

  return value as StockSeriesProps["type"];
};

export const mapSeriesToStockSeries = (
  seriesList: Highcharts.SeriesOptionsType[],
): StockSeriesConfig[] => {
  return seriesList.map((series, index) => {
    const rawSeries = series as unknown as Record<string, unknown>;
    const { type, data, id, name, ...options } = rawSeries;

    return {
      key: `${String(id ?? name ?? "series")}-${index}`,
      type: toSeriesType(type),
      data: data as StockSeriesProps["data"],
      options: {
        ...(options as StockSeriesProps["options"]),
        id: typeof id === "string" ? id : undefined,
        name: typeof name === "string" ? name : undefined,
      },
    };
  });
};
