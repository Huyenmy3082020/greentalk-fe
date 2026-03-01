import { BuildTextStyle } from "./o-graphic-helper";

import type { TextGraphicItem } from "@/types";

export function StaticText({ data }: { data: TextGraphicItem }) {
  return (
    <div
      style={{
        ...BuildTextStyle(data, false),
        zIndex: data.stackingOrder ?? 0,
      }}
    >
      {data.textValue}
    </div>
  );
}
