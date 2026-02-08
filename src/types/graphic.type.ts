export const GraphicItemType = {
  BACKGROUND_IMAGE: 1,
  STATIC_TEXT: 2,
  SCROLL_TEXT: 3,
  GRAPH: 4,
  IMAGE: 5,
  POINT_MONITOR: 6,
} as const;

export type GraphicItem = (typeof GraphicItemType)[keyof typeof GraphicItemType];

export interface BaseGraphic {
  graphicId: number;
  graphicItemType: GraphicItem;
  xPoint?: number;
  yPoint?: number;
  width?: number;
  height?: number;
}

export interface GraphicBackgroundImage extends BaseGraphic {
  graphicItemType: typeof GraphicItemType.BACKGROUND_IMAGE;
  imagePath: string;
  aspectRatio: "0" | "1";
  width: number;
  height: number;
}

export interface GraphicStaticText extends BaseGraphic {
  graphicItemType: typeof GraphicItemType.STATIC_TEXT;
  textValue: string;
  fontSize: number;
  fontColor: string;
  backgroundColor?: string;
  borderEnable?: "0" | "1";
  borderColor?: string;
  width: number;
  height: number;
}
export interface GraphicScrollText extends BaseGraphic {
  graphicItemType: typeof GraphicItemType.SCROLL_TEXT;
  textValue: string;
  width: number;
  fontSize: number;
}

export interface GraphicGraph extends BaseGraphic {
  graphicItemType: typeof GraphicItemType.GRAPH;
  graphId: number;
  width: number;
  height: number;

  pointId1?: number;
  pointId2?: number;
  pointId3?: number;
  pointId4?: number;
  pointId5?: number;
  pointDate1: 0 | 1 | 2; // 0=1h, 1=24h, 2=1week
}
export interface GraphData {
  time: string;
  value: number;
}
export interface GraphicImage extends BaseGraphic {
  graphicItemType: typeof GraphicItemType.IMAGE;
  imagePath: string;
  width: number;
  height: number;
}
export interface GraphicPointTemplate {
  normalImagePath: string;
  warningImagePath: string;
  alarmImagePath: string;
  errorImagePath?: string;
  width: number;
  height: number;
}
export interface GraphicPointMonitor extends BaseGraphic {
  graphicItemType: typeof GraphicItemType.POINT_MONITOR;
  pointId1: number;
  template: GraphicPointTemplate;
  fontSize: number;
  valueType: number;
  valuePosition: 1 | 2 | 3 | 4;
}
export type GraphicResponse =
  | GraphicBackgroundImage
  | GraphicStaticText
  | GraphicScrollText
  | GraphicGraph
  | GraphicImage
  | GraphicPointMonitor;
