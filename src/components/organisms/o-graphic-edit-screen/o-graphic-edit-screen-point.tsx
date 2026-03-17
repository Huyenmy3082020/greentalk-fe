import { useTranslation } from "react-i18next";

import { getBorderStyle } from "../o-graphic-screen/o-graphic-helper";

import { getPointType } from "./o-graphic-helper";

import type { GraphicObject, GraphicPointList } from "@/types";

interface Props {
  dataGraphicObjects: GraphicObject[];
  dataGraphicList: GraphicPointList[];
}

export function GraphicPointValue({ dataGraphicObjects, dataGraphicList }: Props) {
  const { t } = useTranslation("graphic");

  const getValues = (type: number, valueType = 0) => {
    const labels: Record<number, string> = {
      1: t("points.label.cumulativeValue"),
      2: t("points.label.lastTimeCumulativeDifferentialValue"),
      4: t("points.label.oneHourDifferentialCumulativeValue"),
      8: t("points.label.oneDayDifferentialCumulativeValue"),
      16: t("points.label.demandForecastValue"),
      32: t("points.label.demandTargetValue"),
    };

    const result: string[] = [];

    if (type === 2) {
      if (valueType === 1) {
        result.push(t("analogValue"));
      }
      return result;
    }

    Object.keys(labels)
      .map(Number)
      .sort((a, b) => b - a)
      .forEach((bit) => {
        if (valueType >= bit) {
          result.push(labels[bit]);
          valueType = valueType % bit;
        }
      });

    return result;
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
        return (
          <div
            key={object.graphicObjectId}
            style={{
              left: object.xpoint,
              display: "inline",
            }}
          >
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
                <div
                  key={index}
                  style={{
                    whiteSpace: "nowrap",
                  }}
                >
                  {label} : 999999999.9999Unit
                </div>
              ))}
            </div>

            {template?.normalImagePath && (
              <div>
                <img
                  src={template.normalImagePath}
                  alt=""
                  style={{
                    width: template.width ? `${template.width}px` : undefined,
                    height: template.height ? `${template.height}px` : undefined,
                  }}
                />
              </div>
            )}
          </div>
        );
      })}
    </>
  );
}
