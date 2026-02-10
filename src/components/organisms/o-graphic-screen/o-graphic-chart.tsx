import type { ChartGraphicItem } from "@/types";

export function GraphChart({ data }: { data: ChartGraphicItem }) {
  return (
    <div
      className="absolute flex items-center justify-center border rounded bg-gray-50"
      style={{
        left: data.xpoint ?? 0,
        top: data.ypoint ?? 0,
        width: data.width,
        height: data.height,
      }}
    >
      <div className="text-xs text-gray-500">Graph #{data.graphId}</div>
    </div>
  );
}
