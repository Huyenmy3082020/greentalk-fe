import type { TFunction } from "i18next";
import type { CSSProperties } from "react";

import {
  GraphicItemType,
  type BackgroundGraphicItem,
  type GraphicObject,
  type GraphicObjectBase,
  type GraphicTemplate,
  type TextGraphicItem,
} from "@/types";

function mapGraphicBase(item: GraphicObject): GraphicObjectBase {
  return {
    graphicId: item.graphicId,
    graphicObjectId: item.graphicObjectId,
    graphicItemId: item.graphicItemId,
    stackingOrder: item.stackingOrder,

    xpoint: item.xpoint,
    ypoint: item.ypoint,
    borderEnable: item.borderEnable || "0",
    backgroundEnable: item.backgroundEnable || "0",
    valuePosition: item.valuePosition || 0,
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
    // background image and image have same properties
    case GraphicItemType.BACKGROUND_IMAGE:
      return {
        ...base,
        graphicItemId: GraphicItemType.BACKGROUND_IMAGE,
        aspectRatio: item.aspectRatio ?? "",
        imagePath: item.imagePath ?? "",
      };
    // static text and scroll text have same properties,
    case GraphicItemType.STATIC_TEXT:
      return {
        ...base,
        graphicItemId: GraphicItemType.STATIC_TEXT,
        textValue: item.textValue ?? "",
        fontSize: item.fontSize ?? 12,
        fontColor: item.fontColor ?? "#000",
        backgroundEnable: item.backgroundEnable ?? "0",
        backgroundColor: item.backgroundColor,

        borderEnable: item.borderEnable ?? "0",
        borderColor: item.borderColor,
        borderType: item.borderType,

        autoSizeEnable: item.autoSizeEnable ?? "0",

        valueType: item.valueType ?? 0,
        valuePosition: item.valuePosition ?? 0,
      };

    // scroll text has same properties as static text
    case GraphicItemType.SCROLL_TEXT:
      return {
        ...base,
        graphicItemId: GraphicItemType.SCROLL_TEXT,
        textValue: item.textValue ?? "",
        fontSize: item.fontSize ?? 12,
        fontColor: item.fontColor ?? "#000",
        backgroundEnable: item.backgroundEnable ?? "0",
        backgroundColor: item.backgroundColor,

        borderEnable: item.borderEnable ?? "0",
        borderColor: item.borderColor,

        borderType: item.borderType,

        autoSizeEnable: item.autoSizeEnable ?? "0",

        valueType: item.valueType ?? 0,
        valuePosition: item.valuePosition ?? 0,
      };

    // graph has same properties as point monitor
    case GraphicItemType.GRAPH:
      return {
        ...base,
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

        graphicItemId: GraphicItemType.GRAPH,
        graphId: item.graphId ?? 0,
      };

    // image has same properties as background image
    case GraphicItemType.IMAGE:
      return {
        ...base,
        graphicItemId: GraphicItemType.IMAGE,
        imagePath: item.imagePath ?? "",
      };

    // point monitor has same properties as graph
    case GraphicItemType.POINT_MONITOR:
      return {
        ...base,
        graphicItemId: GraphicItemType.POINT_MONITOR,

        templateId: item.templateId ?? 0,
        template: item.template as GraphicTemplate,
        fontSize: item.fontSize ?? 12,
        fontColor: item.fontColor ?? "#000",
        borderColor: item.borderColor,
        borderType: item.borderType,
        borderEnable: item.borderEnable ?? "0",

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

export function BuildBackgroundImageStyle(
  data: BackgroundGraphicItem,
  maxWidth: number,
  maxHeight: number,
): CSSProperties {
  if (data.aspectRatio !== "1") {
    return {
      width: "100%",
      height: "100%",
    };
  }

  const originalWidth = data.width ?? maxWidth;
  const originalHeight = data.height ?? maxHeight;

  const scaleX = maxWidth / originalWidth;
  const scaleY = maxHeight / originalHeight;
  const scale = Math.min(scaleX, scaleY);

  return {
    width: originalWidth * scale,
    height: originalHeight * scale,
  };
}

export function buildPointStatusTextStyle(obj: GraphicObject): CSSProperties {
  const style: CSSProperties = {
    top: 0,
    left: 0,
    fontSize: obj.fontSize ? `${obj.fontSize}px` : undefined,
    color: obj.fontColor ?? undefined,
  };

  if (obj.borderEnable === "1") {
    const count = Number(obj.borderType || 1);
    const color = obj.borderColor || "#000";
    const borderWidth = 1;
    const gap = 1;

    style.border = `${borderWidth}px solid ${color}`;
    style.padding = "1px 1px";

    if (count > 1) {
      style.outline = `${borderWidth}px solid ${color}`;
      style.outlineOffset = `${gap}px`;
    }
  }

  return style;
}

export function BuildTextStyle(data: TextGraphicItem, isScroll: boolean = false): CSSProperties {
  const style: CSSProperties = {
    color: data.fontColor ?? "#000",
    fontSize: data.fontSize ? `${data.fontSize}px` : "12px",
    zIndex: data.stackingOrder ?? 0,
    boxSizing: "border-box",
    display: "flex",
    alignItems: "center",
  };

  if (data.backgroundEnable === "1") {
    style.backgroundColor = data.backgroundColor ?? "#fff";
  }

  if (isScroll) {
    // scroll text luôn cần width để tính vùng chạy
    style.width = data.width ? `${data.width}px` : "300px";

    // nếu có size -> dùng height người dùng nhập
    // nếu auto size -> vẫn nên có minHeight để background hiển thị ổn định
    if (data.autoSizeEnable !== "1") {
      style.height = data.height ? `${data.height}px` : "24px";
    } else {
      style.minHeight = data.fontSize ? `${Math.max(data.fontSize + 8, 24)}px` : "24px";
    }

    style.overflow = "hidden";
    style.whiteSpace = "nowrap";
    style.display = "flex";
    style.alignItems = "center";
  } else {
    if (data.autoSizeEnable === "1") {
      style.display = "inline-block";
    } else {
      style.width = data.width ? `${data.width}px` : undefined;
      style.height = data.height ? `${data.height}px` : undefined;
    }
  }

  Object.assign(style, getBorderStyle(data));

  // font style
  if (data.valueType === 1) {
    style.fontWeight = "bold";
  } else if (data.valueType === 2) {
    style.fontFamily = "ＭＳ ゴシック, sans-serif";
    style.fontStyle = "italic";
  } else if (data.valueType === 3) {
    style.fontFamily = "ＭＳ ゴシック, sans-serif";
    style.fontWeight = "bold";
    style.fontStyle = "italic";
  }

  // align
  if (data.valuePosition === 0) {
    style.textAlign = "left";
    style.justifyContent = isScroll ? "flex-start" : undefined;
  } else if (data.valuePosition === 1) {
    style.textAlign = "center";
    style.justifyContent = isScroll ? "center" : undefined;
  } else if (data.valuePosition === 2) {
    style.textAlign = "right";
    style.justifyContent = isScroll ? "flex-end" : undefined;
  }

  return style;
}
export const getPointValueLabel = (valueType: number, t: TFunction): string => {
  switch (valueType) {
    case 1:
      return t("point.valueType.similar");
    case 2:
      return t("point.valueType.demandTarget");
    case 3:
      return t("point.valueType.demandForecast");
    case 4:
      return t("point.valueType.dayDifferential");
    case 5:
      return t("point.valueType.hourDifferential");
    case 6:
      return t("point.valueType.previousCumulativeDiff");
    case 7:
      return t("point.valueType.cumulative");
    default:
      return "";
  }
};
export const getAlertGraphValueLabel = (valueType: number, t: TFunction): string => {
  switch (valueType) {
    case 1:
      return t("graph.alert.demandForecast");

    case 2:
      return t("graph.alert.demandTarget");

    case 3:
      return t("graph.alert.average");

    case 5:
      return t("graph.alert.level1");

    case 6:
      return t("graph.alert.level2");

    case 7:
      return t("graph.alert.level3");

    case 8:
      return t("graph.alert.level4");

    default:
      return "";
  }
};
export const getBorderStyle = (object: GraphicObject): React.CSSProperties => {
  if (object.borderEnable !== "1") return {};

  const color = object.borderColor || "#000";
  const borderWidth = 1;
  const gap = 1;

  const style: React.CSSProperties = {
    border: `${borderWidth}px ${object.borderType === 1 ? "solid" : "double"} ${color}`,
    padding: "1px 2px",
  };

  const count = Number(object.borderType || 1);

  if (count > 1) {
    style.outline = `${borderWidth}px solid ${color}`;
    style.outlineOffset = `${gap}px`;
  }

  return style;
};
