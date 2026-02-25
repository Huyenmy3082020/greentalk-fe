import type { ScrollTextGraphicItem } from "@/types";

export function ScrollText({ data }: { data: ScrollTextGraphicItem }) {
  const autoSize = data.autoSizeEnable === "1";

  const style: React.CSSProperties = {
    position: "absolute",
    left: data.xpoint ?? 0,
    top: data.ypoint ?? 0,

    width: autoSize ? "auto" : (data.width ?? "auto"),
    height: autoSize ? "auto" : (data.height ?? "auto"),

    fontSize: data.fontSize ?? 14,
    color: data.fontColor ?? "#000",

    backgroundColor:
      data.backgroundEnable === "1" ? (data.backgroundColor ?? "transparent") : "transparent",

    border:
      data.borderEnable === "1"
        ? `${data.borderType === 2 ? "2px" : "1px"} solid ${data.borderColor ?? "#000"}`
        : "none",

    overflow: "hidden",
    whiteSpace: "nowrap",
    zIndex: data.stackingOrder ?? 0,
  };

  return (
    <div style={style}>
      <div
        className="inline-block whitespace-nowrap animate-scroll"
        style={{
          minWidth: "100%",
          zIndex: data.stackingOrder ?? 0,
        }}
      >
        {data.textValue}
      </div>
    </div>
  );
}
