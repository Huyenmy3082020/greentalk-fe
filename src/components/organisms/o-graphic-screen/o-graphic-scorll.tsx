import type { ScrollTextGraphicItem } from "@/types";

export function ScrollText({ data }: { data: ScrollTextGraphicItem }) {
  return (
    <div
      className="absolute overflow-hidden"
      style={{
        left: data.xpoint ?? 0,
        top: data.ypoint ?? 0,
        width: data.width,
        fontSize: data.fontSize,
        color: data.fontColor,
        backgroundColor: data.backgroundEnable === "1" ? data.backgroundColor : undefined,
        border: data.borderEnable === "1" ? `1px solid ${data.borderColor}` : undefined,
      }}
    >
      <div className="inline-block animate-scroll whitespace-nowrap">{data.textValue}</div>
    </div>
  );
}
