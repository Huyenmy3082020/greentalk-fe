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

  xpoint: number;
  ypoint: number;

  width?: number;
  height?: number;

  linkId?: number | null;

  borderEnable: "0" | "1";
  backgroundEnable: "0" | "1";
  valuePosition: number;

  registTime: string;
  updateTime: string;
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

export interface TextGraphicItem extends GraphicObjectBase, TextStyleProps {
  graphicItemId: typeof GraphicItemType.STATIC_TEXT | typeof GraphicItemType.SCROLL_TEXT;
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
  | TextGraphicItem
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
  name?: string;
  isSearch?: boolean;
  graphicId?: number;
};
export type GraphicRegisterRequest = {
  graphicId?: number;
  graphicName: string;
  sortNo?: number;
  displayFlg?: string;
};
export type GraphicPointList = {
  pointId: number;
  pointName: string;
  demandFlag: boolean;
  pointSignalType: number;
};
export type GraphicPointListResponse = ApiListData<GraphicPointList>;
export type GraphicSavePointIndexRequest = {
  graphicId: number;
  graphicObjectId: number;
  xpoint: number;
  ypoint: number;
};
export type GraphicDeleteItemRequest = {
  graphicId: number;
  graphicObjectId: number;
};
export type GraphicUpdateStackOrder = {
  graphicId: number;
  graphicObjectId: number;
  bring: number;
};
export const GraphicEditMode = {
  VIEW: "VIEW",
  EDIT: "EDIT",
} as const;
export type GraphicEditModeType = (typeof GraphicEditMode)[keyof typeof GraphicEditMode];
export const GraphicBringRequest = {
  BRING_FORWARD: 2,
  BRING_TO_FRONT: 1,
  SEND_BACKWARD: 3,
  SEND_TO_BACK: 4,
} as const;
export type GraphicSaveRequest = {
  displayFlg: string;
  graphicName: string;
  sortNo?: number;
};

export type GraphicBaseRequest = {
  graphicId: number;
  graphicItemId: number;
  graphicObjectId?: number;
  width?: number;
  height?: number;
  linkId?: number;
};
export type SaveBackgroundRequest = GraphicBaseRequest & {
  graphicItemId: 1;
  aspectRatio?: string;
  file: File;
};
export type SaveTextRequest = GraphicBaseRequest & {
  graphicItemId: 2;
  textValue: string | null;
  fontSize: number;
  fontColor: string;
  valueType: number;
  valuePosition: number;
  backgroundEnable: boolean;
  backgroundColor: string;
  borderEnable: boolean;
  borderColor: string;
  borderType: number;
  autoSizeEnable: boolean;
  width: number;
  height: number;
  linkId?: number;
};
export type SaveImageRequest = GraphicBaseRequest & {
  graphicItemId: 5;
  width: number;
  height: number;
  file?: File;
};
export type SaveScrollTextRequest = GraphicBaseRequest & {
  graphicItemId: 3;
  textValue: string;
  fontSize: number;
  fontColor: string;
  valueType: number;
  backgroundEnable: boolean;
  backgroundColor: string;
  borderEnable: boolean;
  borderColor: string;
  borderType: number;
  autoSizeEnable: boolean;
  width: number;
  height: number;
};
export type SaveGraphRequest = GraphicBaseRequest & {
  graphicItemId: 4;
  graphId: number;
  width: number;
  height: number;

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

  linkId?: number;
};
export type SavePointRequest = GraphicBaseRequest & {
  graphicItemId: 6;
  pointId1: number;
  templateId?: number;

  borderEnable: boolean;
  borderColor: string;
  borderType: number;

  fontSize: number;
  fontColor: string;

  valueType: number;
  valuePosition: number;

  linkId?: number;
};
export type GraphicSaveObjectRequest =
  | SaveBackgroundRequest
  | SaveImageRequest
  | SaveTextRequest
  | SaveScrollTextRequest
  | SaveGraphRequest
  | SavePointRequest;

/*
 */
export const GRAPHIC_MODAL_TYPE = {
  BACKGROUND: "background",
  TEXT: "text",
  SCROLL_TEXT: "scrollText",
  GRAPH: "graph",
  IMAGE: "image",
  POINT: "point",
} as const;

export type GraphicModalType = (typeof GRAPHIC_MODAL_TYPE)[keyof typeof GRAPHIC_MODAL_TYPE];
export interface GraphicLinkMaster {
  linkId: number;
  menuItemId: number;
  graphicId: number;
  menuItemName: string;
  graphicName: string;
}
export type GraphicLinkMasterParam = {
  graphicId: number;
};
export type GraphicLinkMasterResponse = ApiListData<GraphicLinkMaster>;
export type GraphicListGraph = {
  graphId: number;
  graphName: string;
};
export type GraphicListGraphResponse = ApiListData<GraphicListGraph>;
export type PointGraph = {
  pointId: number;
  pointName: string;
  oldType: number;
};
export type PointGraphResponse = ApiListData<PointGraph>;

export type GraphicPopupType = "create" | "edit";

export const GraphicPopupType = {
  CREATE: "create",
  EDIT: "edit",
} as const;
export const LabelClassName = {
  label: "bg-slate-50",
} as const;

/*
1: Show full image (contain) 
2: Fill full frame (cover) 
*/
export const ASPECT_RATIO = {
  ONE: "1",
  TWO: "2",
} as const;

export type AspectRatio = (typeof ASPECT_RATIO)[keyof typeof ASPECT_RATIO];
/*
0: Left
1: Center
2: Right
*/
export const ALIGN_TYPE = {
  LEFT: "left",
  CENTER: "center",
  RIGHT: "right",
} as const;

export type AlignType = (typeof ALIGN_TYPE)[keyof typeof ALIGN_TYPE];
/*
0: Disable background
1: Enable background
*/
export const BACKGROUND_ENABLE = {
  DISABLE: "0",
  ENABLE: "1",
} as const;

export type BackgroundEnable = (typeof BACKGROUND_ENABLE)[keyof typeof BACKGROUND_ENABLE];
/*
0: Disable border
1: Enable border
*/
export const BORDER_ENABLE = {
  DISABLE: "0",
  ENABLE: "1",
} as const;

export type BorderEnable = (typeof BORDER_ENABLE)[keyof typeof BORDER_ENABLE];
/*
0: Disable auto size (manual size)
1: Enable auto size
*/
export const AUTO_SIZE_ENABLE = {
  DISABLE: "0",
  ENABLE: "1",
} as const;

export type AutoSizeEnable = (typeof AUTO_SIZE_ENABLE)[keyof typeof AUTO_SIZE_ENABLE];
