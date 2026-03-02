import { LinkableGraphicWrapper } from "../o-graphic-screen-chart-render-link";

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
          <LinkableGraphicWrapper
            key={obj.graphicObjectId}
            linkId={obj.linkId ?? undefined}
            zIndex={obj.stackingOrder}
          >
            <div
              style={{
                position: "absolute",
                top: obj.ypoint ?? 0,
                left: obj.xpoint ?? 0,
              }}
            >
              <OLineChart
                series={graphicData.data}
                format={graphicData.format}
                width={obj.width}
                height={obj.height}
              />
            </div>
          </LinkableGraphicWrapper>
        );
      })}
    </>
  );
};
