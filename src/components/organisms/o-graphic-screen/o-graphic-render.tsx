import { BackgroundImage } from "./o-graphic-backgroud-image";
import { GraphChart } from "./o-graphic-chart";
import { ImageItem } from "./o-graphic-image";
import { PointMonitor } from "./o-graphic-point-monitor";
import { ScrollText } from "./o-graphic-scorll";
import { StaticText } from "./o-graphic-static";

import { GraphicItemType, type GraphicItemUnion } from "@/types/graphic.type";

export function GraphicRenderer({ item }: { item: GraphicItemUnion }) {
  switch (item.graphicItemId) {
    case GraphicItemType.BACKGROUND_IMAGE:
      return <BackgroundImage data={item} />;

    case GraphicItemType.STATIC_TEXT:
      return <StaticText data={item} />;

    case GraphicItemType.SCROLL_TEXT:
      return <ScrollText data={item} />;

    case GraphicItemType.GRAPH:
      return <GraphChart data={item} />;

    case GraphicItemType.IMAGE:
      return <ImageItem item={item} />;

    case GraphicItemType.POINT_MONITOR:
      return <PointMonitor item={item} />;

    default:
      return null;
  }
}
