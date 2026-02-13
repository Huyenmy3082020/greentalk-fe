import { BackgroundImage } from "./o-graphic-backgroud-image";
import { ImageItem } from "./o-graphic-image";
import { ScrollText } from "./o-graphic-scorll";
import { StaticText } from "./o-graphic-static";

import { GraphicItemType, type GraphicItemUnion } from "@/types";

export function GraphicRenderer({ item }: { item: GraphicItemUnion }) {
  switch (item.graphicItemId) {
    case GraphicItemType.BACKGROUND_IMAGE:
      return <BackgroundImage data={item} />;

    case GraphicItemType.STATIC_TEXT:
      return <StaticText data={item} />;

    case GraphicItemType.SCROLL_TEXT:
      return <ScrollText data={item} />;

    case GraphicItemType.IMAGE:
      return <ImageItem item={item} />;

    default:
      return null;
  }
}
