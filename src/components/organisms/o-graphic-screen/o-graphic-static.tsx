import type { StaticTextGraphicItem } from "@/types";

export function StaticText({ data }: { data: StaticTextGraphicItem }) {
  return (
    <div
      className="absolute flex items-center justify-center"
      style={{
        left: data.xpoint ?? 0,
        top: data.ypoint ?? 0,
        width: data.width,
        height: data.height,
        fontSize: data.fontSize ?? 12,
        color: data.fontColor ?? "#000",
        backgroundColor: data.backgroundEnable === "1" ? data.backgroundColor : undefined,
        border: data.borderEnable === "1" ? `1px solid ${data.borderColor}` : undefined,
        zIndex: data.stackingOrder ?? 0,
        borderStyle: data.borderType === 2 ? "solid" : "dashed",
      }}
    >
      {data.textValue}
    </div>
  );
}
