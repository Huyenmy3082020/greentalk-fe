import { BuildTextStyle } from "./o-graphic-helper";

import type { TextGraphicItem } from "@/types";

export function ScrollText({ data }: { data: TextGraphicItem }) {
  return (
    <div
      style={{
        ...BuildTextStyle(data, true),
        display: "flex",
        alignItems: "center",
      }}
    >
      <div className="scroll-text">{data.textValue}</div>
    </div>
  );
}
