import { DraggableWrapper } from "../o-graphic-edit-screen/o-graphic-draggable-wrapper";

import { BackgroundImage } from "./o-graphic-backgroud-image";
import { ImageItem } from "./o-graphic-image";
import { ScrollText } from "./o-graphic-scorll";
import { StaticText } from "./o-graphic-static";

import {
  GraphicEditMode,
  GraphicItemType,
  type GraphicEditModeType,
  type GraphicItemUnion,
} from "@/types";

interface GraphicRendererProps {
  item: GraphicItemUnion;
  mode?: GraphicEditModeType;
  onPositionChange?: (graphicObjectId: number, x: number, y: number, graphicId: number) => void;
}

export function GraphicRenderer({ item, mode, onPositionChange }: GraphicRendererProps) {
  const renderContent = () => {
    switch (item.graphicItemId) {
      case GraphicItemType.BACKGROUND_IMAGE:
        return <BackgroundImage data={item} mode={mode} />;

      case GraphicItemType.STATIC_TEXT:
        return <StaticText data={item} mode={mode} />;

      case GraphicItemType.SCROLL_TEXT:
        return <ScrollText data={item} mode={mode} />;

      case GraphicItemType.IMAGE:
        return <ImageItem item={item} mode={mode} />;

      default:
        return null;
    }
  };
  const content = renderContent();
  const isBackground = item.graphicItemId === GraphicItemType.BACKGROUND_IMAGE;
  if (mode === GraphicEditMode.EDIT && !isBackground) {
    return (
      <DraggableWrapper
        x={item.xpoint ?? 0}
        y={item.ypoint ?? 0}
        zIndex={item.stackingOrder}
        onDragEnd={(x, y) => {
          onPositionChange?.(item.graphicObjectId, x, y, item.graphicId);
        }}
      >
        {content}
      </DraggableWrapper>
    );
  }

  return (
    <div
      style={{
        position: isBackground ? undefined : "absolute",
        top: isBackground ? 0 : (item.ypoint ?? 0),
        left: isBackground ? 0 : (item.xpoint ?? 0),
        zIndex: isBackground ? 0 : (item.stackingOrder ?? 1),
      }}
    >
      {content}
    </div>
  );
}
