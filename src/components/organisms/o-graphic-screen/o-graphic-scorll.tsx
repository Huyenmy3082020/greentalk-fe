import { BuildTextStyle } from "./o-graphic-helper";

import type { TextGraphicItem } from "@/types";

export function ScrollText({ data }: { data: TextGraphicItem }) {
  return (
    <div style={BuildTextStyle(data, true)}>
      <div className="animate-scroll">{data.textValue}</div>
    </div>
  );
}
