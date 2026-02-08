import type { GraphicStaticText } from "@/types/graphic.type";

export function StaticText({ data }: { data: GraphicStaticText }) {
  return (
    <div
      className="absolute flex items-center justify-center"
      style={{
        left: data.xPoint ?? 0,
        top: data.yPoint ?? 0,
        width: data.width,
        height: data.height,
        fontSize: data.fontSize,
        color: data.fontColor,
        backgroundColor: data.backgroundColor,
        border: data.borderEnable === "1" ? `1px solid ${data.borderColor}` : undefined,
      }}
    >
      {data.textValue}
    </div>
  );
}
