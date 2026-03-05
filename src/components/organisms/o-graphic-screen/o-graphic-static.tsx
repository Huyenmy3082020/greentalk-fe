import { BuildTextStyle } from "./o-graphic-helper";
import { LinkableGraphicWrapper } from "./o-graphic-screen-chart-render-link";

import type { TextGraphicItem } from "@/types";

interface StaticTextProps {
  data: TextGraphicItem;
}

export function StaticText({ data }: StaticTextProps) {
  return (
    <LinkableGraphicWrapper linkId={data.linkId ?? undefined} zIndex={data.stackingOrder} isStatic>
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
