"use client";

import React from "react";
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
        8: t("points.label.oneHourDifferentialCumulativeValue"),
        4: t("points.label.oneDayDifferentialCumulativeValue"),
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

  const renderPointText = (
    object: GraphicObject,
    pointName: string,
    values: string[],
    borderStyle: React.CSSProperties,
  ) => {
    return (
      <div
        style={{
          fontSize: object.fontSize ?? 12,
          color: object.fontColor ?? "#000",
          whiteSpace: "nowrap",
          ...borderStyle,
        }}
      >
        <div className="font-bold">{pointName}</div>

        {values.map((label, index) => (
          <div key={index} className="nok-wrap">
            {label} : 999999999.9999Unit
          </div>
        ))}
      </div>
    );
  };
  const renderPointImage = (object: GraphicObject) => {
    const template = object.template;
    const mainImageUrl = getFullUrl(template?.normalImagePath);

    const hasImage = template?.normalImagePath !== null && template?.normalImagePath !== undefined;

    if (!mainImageUrl || !hasImage) return null;

    const imageWidth = template?.width ?? null;
    const imageHeight = template?.height ?? null;

    return (
      <div
        style={{
          width: imageWidth ?? "auto",
          height: imageHeight ?? "auto",
          flexShrink: 0,
          display: "inline-block",
        }}
      >
        <img
          src={mainImageUrl}
          alt=""
          draggable={false}
          onDragStart={(e) => e.preventDefault()}
          style={{
            ...(imageWidth !== null && imageWidth !== undefined ? { width: imageWidth } : {}),
            ...(imageHeight !== null && imageHeight !== undefined ? { height: imageHeight } : {}),
            userSelect: "none",
            display: "block",
          }}
        />
      </div>
    );
  };

  const renderContent = (text: React.ReactNode, image: React.ReactNode, obj: GraphicObject) => {
    if (!image) return text;

    const pos = Number(obj.valuePosition);
    const gap = obj.borderEnable === "1" ? "6px" : "0px";

    switch (pos) {
      case 1:
        return (
          <div className="flex flex-col items-start" style={{ gap }}>
            {text}
            {image}
          </div>
        );

      case 2:
        return (
          <div className="flex flex-col items-start" style={{ gap }}>
            {image}
            {text}
          </div>
        );

      case 3:
        return (
          <div className="flex items-start" style={{ gap }}>
            {text}
            {image}
          </div>
        );

      case 4:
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
        const borderStyle = getBorderStyle(object);

        const text = renderPointText(object, point.pointName, values, borderStyle);
        const image = renderPointImage(object);

        return (
          <div
            key={object.graphicObjectId}
            style={{
              position: "absolute",
              left: object.xpoint,
              top: object.ypoint,
              zIndex: object.stackingOrder ?? 0,
              whiteSpace: "nowrap",
            }}
          >
            {renderContent(text, image, object)}
          </div>
        );
      })}
    </>
  );
}
