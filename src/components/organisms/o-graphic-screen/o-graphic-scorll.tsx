import type { GraphicScrollText } from "@/types/graphic.type";

export function ScrollText({ data }: { data: GraphicScrollText }) {
  return (
    <div
      className="absolute overflow-hidden whitespace-nowrap"
      style={{
        left: data.xPoint,
        top: data.yPoint,
        width: data.width,
        fontSize: data.fontSize,
      }}
    >
      <div className="animate-marquee inline-block">{data.textValue}</div>
    </div>
  );
}
