import type { ApiListData } from "./api.types";

export const GraphicItemType = {
  BACKGROUND_IMAGE: 1,
  STATIC_TEXT: 2,
  SCROLL_TEXT: 3,
  GRAPH: 4,
  IMAGE: 5,
  POINT_MONITOR: 6,
} as const;

export type GraphicItem = (typeof GraphicItemType)[keyof typeof GraphicItemType];
export interface GraphicObjectBase {
  graphicId: number;
  graphicObjectId: number;
  graphicItemId: GraphicItem;
  stackingOrder: number;
  fontColor: string | null;
  fontSize: number | null;
  textValue: string | null;

  xpoint: number;
  ypoint: number;

  width?: number;
  height?: number;

  linkId?: number | null;

  registTime: string;
  updateTime: string;
  borderEnable: "0" | "1";
  borderColor?: string;
  borderType?: number;
  backgroundEnable: "0" | "1";
  autoSizeEnable: "0" | "1";
  valuePosition: number;
  backgroundColor?: string;
}
export interface TextStyleProps {
  textValue: string | null;
  fontSize: number | null;
  fontColor: string | null;

  backgroundEnable: "0" | "1";
  backgroundColor?: string;

  borderEnable: "0" | "1";
  borderColor?: string;
  borderType?: number;

  autoSizeEnable: "0" | "1";

  valueType: number;
  valuePosition: number;
}
export interface GraphicTemplate {
  templateId: number;
  templateName: string;
  templateDeletableFlag: string;

  normalImagePath?: string;
  alert1ImagePath?: string;
  alert2ImagePath?: string;
  alert3ImagePath?: string;
  alert4ImagePath?: string;
  secessionImagePath?: string;
  lockImagePath?: string;
  faultImagePath?: string;
  startupImagePath?: string;
  onImagePath?: string;
  offImagePath?: string;

  width: number;
  height: number;

  registTime: string;
  updateTime: string;
}
export interface BackgroundGraphicItem extends GraphicObjectBase {
  graphicItemId: typeof GraphicItemType.BACKGROUND_IMAGE;
  aspectRatio: string;
  imagePath: string;
}
export interface StaticTextGraphicItem extends GraphicObjectBase, TextStyleProps {
  graphicItemId: typeof GraphicItemType.STATIC_TEXT;
}
export interface ScrollTextGraphicItem extends GraphicObjectBase, TextStyleProps {
  graphicItemId: typeof GraphicItemType.SCROLL_TEXT;
}
export interface ChartGraphicItem extends GraphicObjectBase {
  graphicItemId: typeof GraphicItemType.GRAPH;
  graphId: number;
}
export interface ImageGraphicItem extends GraphicObjectBase {
  graphicItemId: typeof GraphicItemType.IMAGE;
  imagePath: string;
}
export interface PointGraphicItem extends GraphicObjectBase {
  graphicItemId: typeof GraphicItemType.POINT_MONITOR;

  templateId: number;
  template: GraphicTemplate;

  normalImagePath?: string;
  widthTemplate?: number;
  heightTemplate?: number;

  pointId1?: number;
  pointId2?: number;
  pointId3?: number;
  pointId4?: number;
  pointId5?: number;

  pointDate1?: number;
  pointDate2?: number;
  pointDate3?: number;
  pointDate4?: number;
  pointDate5?: number;

  valueType: number;
  valuePosition: number;
}
export interface GraphicObject {
  // ===== base =====
  graphicId: number;
  graphicObjectId: number;
  graphicItemId: GraphicItem;
  stackingOrder: number;

  xpoint: number;
  ypoint: number;

  width?: number;
  height?: number;
  linkId?: number | null;

  registTime: string;
  updateTime: string;

  // ===== common graphic =====
  templateId?: number;
  graphId?: number;
  aspectRatio?: string;
  imagePath?: string;

  // ===== text =====
  textValue?: string | null;
  fontSize?: number | null;
  fontColor?: string | null;

  backgroundEnable?: "0" | "1";
  backgroundColor?: string;

  borderEnable?: "0" | "1";
  borderColor?: string;
  borderType?: number;

  autoSizeEnable?: "0" | "1";

  valueType?: number;
  valuePosition?: number;

  // ===== template / point monitor =====
  template?: GraphicTemplate;
  normalImagePath?: string;

  widthTemplate?: number;
  heightTemplate?: number;

  pointId1?: number;
  pointId2?: number;
  pointId3?: number;
  pointId4?: number;
  pointId5?: number;

  pointDate1?: number;
  pointDate2?: number;
  pointDate3?: number;
  pointDate4?: number;
  pointDate5?: number;
}

export interface GraphicObjectList {
  graphicId: number;
  graphicName: string;
  sortNo: number;
  displayFlg: string;
  userId: string;
  registTime: string;
  updateTime: string;
}
export type GraphicObjectQueryParams = {
  graphicId: number;
};
export type GraphicObjectResponse = ApiListData<GraphicObject>;
export type GraphicListResponse = ApiListData<GraphicObjectList>;
export type GraphicItemUnion =
  | BackgroundGraphicItem
  | StaticTextGraphicItem
  | ScrollTextGraphicItem
  | ChartGraphicItem
  | ImageGraphicItem
  | PointGraphicItem;
export interface GraphicGetPointStatusResponse {
  pointName: string;
  imagePath: string;
  lockImagePath: string;
  values: string[];
  lock: number;
  secession: number;
  controlUrl: string;
}
export interface GraphicGetPointStatusParam {
  graphicId: number;
  graphicObjectId: number;
  status?: number;
}
export const LockSecessionStatus = {
  unlock: 0,
  lock: 1,
  secessionOff: 2,
  secessionOn: 3,
} as const;

export type LockSecessionStatusType =
  (typeof LockSecessionStatus)[keyof typeof LockSecessionStatus];
export interface GraphicCreateReponse {
  name: string;
  type: string;
  color: string;
  data: string;
  stack: string;
  valueSuffix: string;
}
export interface GraphicCreateSeries {
  name: string;
  type: "line" | "column" | "area" | "spline" | "pie";
  color?: string;
  data: [number, number][];
  stack?: string;
  valueSuffix?: string;
}
export interface GraphicCreateResponse {
  data: GraphicCreateSeries[];
  format: string;
}
export type GraphicListQuery = {
  name: string;
};
