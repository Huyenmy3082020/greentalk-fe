import { BuildTextStyle } from "./o-graphic-helper";

import type { TextGraphicItem } from "@/types";

interface StaticTextProps {
  data: TextGraphicItem;
  onClick?: () => void;
}

export function StaticText({ data, onClick }: StaticTextProps) {
  return (
    <div
      onClick={onClick}
      style={{
        ...BuildTextStyle(data, false),
        zIndex: data.stackingOrder ?? 0,
        cursor: onClick ? "pointer" : "default",
      }}
    >
      {data.textValue}
    </div>
  );
}
