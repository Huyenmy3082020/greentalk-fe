export type AChartTooltipItem = {
  name: string;
  value: number;
  color: string;
};

export type AChartTooltipProps = {
  title: string;
  items: AChartTooltipItem[];
  unit: string;
};
