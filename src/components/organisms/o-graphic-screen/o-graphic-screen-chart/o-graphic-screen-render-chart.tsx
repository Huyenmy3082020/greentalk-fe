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
              left: obj.xpoint,
              top: obj.ypoint,
              width: obj.width ?? 400,
              height: obj.height ?? 300,
              zIndex: obj.stackingOrder ?? 0,
            }}
          >
            <OLineChart series={graphicData.data} format={graphicData.format} />
          </div>
        );
      })}
    </>
  );
};
