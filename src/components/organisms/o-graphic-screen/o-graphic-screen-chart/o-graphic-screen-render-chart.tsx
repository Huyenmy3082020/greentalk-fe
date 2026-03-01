import { OLineChart } from "./o-graphic-screen-line-chart";

import type { GraphicCreateResponse, GraphicObject } from "@/types";

interface RendererProps {
  dataGraphicObjects: GraphicObject[];
  dataGraphics: (GraphicCreateResponse | undefined)[];
}
export const OGraphicScreenChartRenderer = ({
  dataGraphicObjects,
  dataGraphics,
}: RendererProps) => {
  return (
    <>
      {dataGraphicObjects.map((obj, index) => {
        const graphicData = dataGraphics[index];
        if (!graphicData) return null;

        return (
          <div
            key={obj.graphicObjectId}
            style={{
              position: "absolute",
              top: obj.ypoint ?? 0,
              left: obj.xpoint ?? 0,
              width: obj.width ?? 400,
              height: obj.height ?? 300,
              zIndex: obj.stackingOrder ?? 0,
            }}
          >
            <div
              style={{
                width: "100%",
                height: "100%",
              }}
            >
              <OLineChart series={graphicData.data} format={graphicData.format} />
            </div>
          </div>
        );
      })}
    </>
  );
};
