import { BuildTextStyle } from "./o-graphic-helper";
import { LinkableGraphicWrapper } from "./o-graphic-screen-chart-render-link";

import type { GraphicEditModeType, TextGraphicItem } from "@/types";
export function ScrollText({ data, mode }: { data: TextGraphicItem; mode?: GraphicEditModeType }) {
  return (
    <LinkableGraphicWrapper type={mode} obj={data}>
      <div
        style={{
          ...BuildTextStyle(data, true),
          overflow: "hidden",
          display: "flex",
          alignItems: "center",
        }}
      >
        <div className="scroll-text">{data.textValue}</div>
      </div>
    </LinkableGraphicWrapper>
  );
}
