import { OColumnChart } from "./o-graphic-screen-column-chart";
import { OPieChart } from "./o-graphic-screen-pie";

interface OLineChartProps {
  series: any[];
  format: string;
  width?: number;
  height?: number;
  graphicId?: number;
}

export const OChartRender = ({ series, format, width, height, graphicId }: OLineChartProps) => {
  const isPie = ["6", "7", "8"].includes(String(graphicId));
  const is3060 = ["1", "2"].includes(String(graphicId));

  if (isPie) {
    return <OPieChart series={series} width={width} height={height} />;
  }

  return (
    <OColumnChart series={series} format={format} width={width} height={height} is3060={is3060} />
  );
};
