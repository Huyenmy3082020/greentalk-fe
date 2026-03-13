import { BuildTextStyle } from "./o-graphic-helper";
import { LinkableGraphicWrapper } from "./o-graphic-screen-chart-render-link";

import type { GraphicEditModeType, TextGraphicItem } from "@/types";

interface StaticTextProps {
  data: TextGraphicItem;
  mode?: GraphicEditModeType;
}

export function StaticText({ data, mode }: StaticTextProps) {
  return (
    <LinkableGraphicWrapper obj={data ?? undefined} zIndex={data.stackingOrder} type={mode}>
      <div
        style={{
          ...BuildTextStyle(data, false),
          zIndex: data.stackingOrder ?? 0,
          cursor: data.linkId ? "pointer" : "default",
          display: "flex",
          alignItems: "center",
        }}
      >
        {data.textValue}
      </div>
    </LinkableGraphicWrapper>
  );
}
