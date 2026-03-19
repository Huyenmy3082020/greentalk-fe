import { useTranslation } from "react-i18next";

import { getBorderStyle } from "../o-graphic-screen/o-graphic-helper";

import { getPointType } from "./o-graphic-helper";

import type { GraphicObject, GraphicPointList } from "@/types";

import { getFullUrl } from "@/lib/helpers/get-url-helper";

interface Props {
  dataGraphicObjects: GraphicObject[];
  dataGraphicList: GraphicPointList[];
}

export function GraphicPointValue({ dataGraphicObjects, dataGraphicList }: Props) {
  const { t } = useTranslation("graphic");

  const getValues = (type: number, valueType = 0) => {
    const result: string[] = [];

    if (type === 2) {
      if (valueType === 1) result.push(t("points.label.analogValue"));
      return result;
    }

    if (type === 3) {
      const map3: Record<number, string> = {
        8: t("points.label.oneDayDifferentialCumulativeValue"),
        4: t("points.label.oneHourDifferentialCumulativeValue"),
        2: t("points.label.lastTimeCumulativeDifferentialValue"),
        1: t("points.label.cumulativeValue"),
      };
      [8, 4, 2, 1].forEach((bit) => {
        if (Math.floor(valueType / bit) === 1) {
          result.push(map3[bit]);
          valueType = valueType % bit;
        }
      });
      return result;
    }

    if (type === 4) {
      const map4: Record<number, string> = {
        32: t("points.label.cumulativeValue"),
        16: t("points.label.lastTimeCumulativeDifferentialValue"),
        8: t("points.label.oneDayDifferentialCumulativeValue"),
        4: t("points.label.oneHourDifferentialCumulativeValue"),
        2: t("points.label.demandForecastValue"),
        1: t("points.label.demandTargetValue"),
      };
      [32, 16, 8, 4, 2, 1].forEach((bit) => {
        if (Math.floor(valueType / bit) === 1) {
          result.push(map4[bit]);
          valueType = valueType % bit;
        }
      });
      return result;
    }

    return result;
  };

  const renderContent = (text: React.ReactNode, image: React.ReactNode, obj: GraphicObject) => {
    if (!image) return text;

    const pos = Number(obj.valuePosition);
    const gap = obj.borderEnable === "1" ? "6px" : "0px";

    switch (pos) {
      case 1: // text above image
        return (
          <div className="flex flex-col items-start" style={{ gap }}>
            {text}
            {image}
          </div>
        );
      case 2: // image above text
        return (
          <div className="flex flex-col items-start" style={{ gap }}>
            {image}
            {text}
          </div>
        );
      case 3: // text left of image
        return (
          <div className="flex items-start" style={{ gap }}>
            {text}
            {image}
          </div>
        );
      case 4: // image left of text
        return (
          <div className="flex items-start" style={{ gap }}>
            {image}
            {text}
          </div>
        );
      default:
        return image;
    }
  };

  return (
    <>
      {dataGraphicObjects.map((object) => {
        const point = dataGraphicList.find((p) => p.pointId === object.pointId1);
        if (!point) return null;

        const type = getPointType(point);
        const values = getValues(Number(type), object.valueType);
        const template = object.template;
        const borderStyle = getBorderStyle(object);
        const url = getFullUrl(template?.normalImagePath);

        const text = (
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              fontSize: object.fontSize ?? 12,
              color: object.fontColor ?? "#000",
              ...borderStyle,
            }}
          >
            <div style={{ fontWeight: "bold" }}>{point.pointName}</div>
            {values.map((label, index) => (
              <div key={index} style={{ whiteSpace: "nowrap" }}>
                {label} : 999999999.9999Unit
              </div>
            ))}
          </div>
        );

        const image = template?.normalImagePath ? (
          <div
            style={{
              width: template.width ?? undefined,
              height: template.height ?? undefined,
              position: "relative",
              overflow: "hidden",
            }}
          >
            <img
              src={url}
              alt=""
              draggable={false}
              onDragStart={(e) => e.preventDefault()}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "contain",
                display: "block",
                userSelect: "none",
              }}
            />
          </div>
        ) : null;

        return (
          <div
            key={object.graphicObjectId}
            style={{
              left: object.xpoint,
              display: "inline",
            }}
          >
            {renderContent(text, image, object)}
          </div>
        );
      })}
    </>
  );
}
