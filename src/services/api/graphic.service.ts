import { GraphicItemType, type GraphicResponse } from "@/types/graphic.type";

export const MOCK_GRAPHIC_DATA: GraphicResponse[] = [
  {
    graphicId: 1,
    graphicItemType: GraphicItemType.BACKGROUND_IMAGE,
    imagePath: "https://en.unbilgi.com/wp-content/uploads/2021/04/Blackpink-Rose-Facts.jpg",
    aspectRatio: "1",
    width: 1920,
    height: 1080,
  },

  {
    graphicId: 2,
    graphicItemType: GraphicItemType.STATIC_TEXT,
    xPoint: 100,
    yPoint: 40,
    textValue: "Hello world",
    fontSize: 24,
    fontColor: "#333333",
    backgroundColor: "#ffffffcc",
    borderEnable: "1",
    borderColor: "#dddddd",
    width: 400,
    height: 40,
  },

  {
    graphicId: 3,
    graphicItemType: GraphicItemType.SCROLL_TEXT,
    xPoint: 50,
    yPoint: 980,
    textValue: "Hôm nay là thứ 7",
    fontSize: 16,
    width: 1800,
  },

  {
    graphicId: 4,
    graphicItemType: GraphicItemType.POINT_MONITOR,
    xPoint: 120,
    yPoint: 120,
    pointId1: 201,
    template: {
      normalImagePath: "https://en.unbilgi.com/wp-content/uploads/2021/04/Blackpink-Rose-Facts.jpg",
      warningImagePath:
        "https://en.unbilgi.com/wp-content/uploads/2021/04/Blackpink-Rose-Facts.jpg",
      alarmImagePath: "https://en.unbilgi.com/wp-content/uploads/2021/04/Blackpink-Rose-Facts.jpg",
      errorImagePath: "https://en.unbilgi.com/wp-content/uploads/2021/04/Blackpink-Rose-Facts.jpg",
      width: 48,
      height: 48,
    },
    fontSize: 12,
    valueType: 1, // current
    valuePosition: 4,
  },

  {
    graphicId: 5,
    graphicItemType: GraphicItemType.IMAGE,
    xPoint: 300,
    yPoint: 120,
    imagePath: "https://en.unbilgi.com/wp-content/uploads/2021/04/Blackpink-Rose-Facts.jpg",
    width: 64,
    height: 64,
  },

  {
    graphicId: 6,
    graphicItemType: GraphicItemType.GRAPH,
    xPoint: 600,
    yPoint: 200,
    graphId: 10,
    width: 600,
    height: 400,
    pointId1: 101,
    pointId2: 102,
    pointDate1: 0,
  },
];

export const graphicService = {
  /**
   * GET graphic layout/config
   */
  async getGraphic(graphicId: number): Promise<GraphicResponse[]> {
    return MOCK_GRAPHIC_DATA.filter((item) => item.graphicId === graphicId);
  },
};
