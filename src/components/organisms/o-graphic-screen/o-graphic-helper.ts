import {
  GraphicItemType,
  type GraphicObject,
  type GraphicObjectBase,
  type GraphicTemplate,
} from "@/types";

function mapGraphicBase(item: GraphicObject): GraphicObjectBase {
  return {
    graphicId: item.graphicId,
    graphicObjectId: item.graphicObjectId,
    graphicItemId: item.graphicItemId,
    stackingOrder: item.stackingOrder,

    fontColor: item.fontColor || "#000",
    fontSize: item.fontSize || 12,
    textValue: item.textValue || "",

    xpoint: item.xpoint,
    ypoint: item.ypoint,
    borderType: item.borderType,
    borderEnable: item.borderEnable || "0",
    borderColor: item.borderColor,
    backgroundEnable: item.backgroundEnable || "0",
    autoSizeEnable: item.autoSizeEnable || "0",
    valuePosition: item.valuePosition || 0,
    backgroundColor: item.backgroundColor,
    width: item.width,
    height: item.height,

    linkId: item.linkId ?? null,

    registTime: item.registTime,
    updateTime: item.updateTime,
  };
}

export function mapGraphicObjectResponse(item: GraphicObject) {
  const base = mapGraphicBase(item);

  switch (item.graphicItemId) {
    // ===== BACKGROUND IMAGE =====
    case GraphicItemType.BACKGROUND_IMAGE:
      return {
        ...base,
        graphicItemId: GraphicItemType.BACKGROUND_IMAGE,
        aspectRatio: item.aspectRatio ?? "",
        imagePath: item.imagePath ?? "",
      };

    // ===== STATIC TEXT =====
    case GraphicItemType.STATIC_TEXT:
      return {
        ...base,
        graphicItemId: GraphicItemType.STATIC_TEXT,

        backgroundEnable: item.backgroundEnable ?? "0",
        backgroundColor: item.backgroundColor,

        borderEnable: item.borderEnable ?? "0",
        borderColor: item.borderColor,
        borderType: item.borderType,

        autoSizeEnable: item.autoSizeEnable ?? "0",

        valueType: item.valueType ?? 0,
        valuePosition: item.valuePosition ?? 0,
      };

    // ===== SCROLL TEXT =====
    case GraphicItemType.SCROLL_TEXT:
      return {
        ...base,
        graphicItemId: GraphicItemType.SCROLL_TEXT,

        backgroundEnable: item.backgroundEnable ?? "0",
        backgroundColor: item.backgroundColor,

        borderEnable: item.borderEnable ?? "0",
        borderColor: item.borderColor,
        borderType: item.borderType,

        autoSizeEnable: item.autoSizeEnable ?? "0",

        valueType: item.valueType ?? 0,
        valuePosition: item.valuePosition ?? 0,
      };

    // ===== GRAPH =====
    case GraphicItemType.GRAPH:
      return {
        ...base,
        graphicItemId: GraphicItemType.GRAPH,
        graphId: item.graphId ?? 0,
      };

    // ===== IMAGE =====
    case GraphicItemType.IMAGE:
      return {
        ...base,
        graphicItemId: GraphicItemType.IMAGE,
        imagePath: item.imagePath ?? "",
      };

    // ===== POINT MONITOR =====
    case GraphicItemType.POINT_MONITOR:
      return {
        ...base,
        graphicItemId: GraphicItemType.POINT_MONITOR,

        templateId: item.templateId ?? 0,
        template: item.template as GraphicTemplate,

        normalImagePath: item?.normalImagePath,
        widthTemplate: item?.widthTemplate,
        heightTemplate: item?.heightTemplate,

        pointId1: item?.pointId1,
        pointId2: item?.pointId2,
        pointId3: item?.pointId3,
        pointId4: item?.pointId4,
        pointId5: item.pointId5,

        pointDate1: item.pointDate1,
        pointDate2: item.pointDate2,
        pointDate3: item.pointDate3,
        pointDate4: item.pointDate4,
        pointDate5: item.pointDate5,

        valueType: item.valueType ?? 0,
        valuePosition: item.valuePosition ?? 0,
      };

    default:
      throw new Error(`Unsupported graphicItemId: ${item.graphicItemId}`);
  }
}
