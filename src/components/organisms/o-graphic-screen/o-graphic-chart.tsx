import type { GraphicGraph } from "@/types/graphic.type";

export function GraphChart({ data }: { data: GraphicGraph }) {
  return (
    <div
      className="absolute flex items-center justify-center border rounded bg-gray-50"
      style={{
        left: data.xPoint,
        top: data.yPoint,
        width: data.width,
        height: data.height,
      }}
    >
      <div className="text-xs text-gray-500">Graph #{data.graphId}</div>
    </div>
  );
}
