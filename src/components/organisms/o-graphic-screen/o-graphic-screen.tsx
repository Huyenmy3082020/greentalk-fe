"use client";

import { useEffect, useMemo, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useSearchParams, useNavigate } from "react-router";

import { mapGraphicObjectResponse } from "./o-graphic-helper";
import { GraphicRenderer } from "./o-graphic-render";
import { OGraphicScreenChartRenderer } from "./o-graphic-screen-chart/o-graphic-screen-render-chart";
import { PointStatusLayer } from "./o-point-graphic-layer";

import { ASelect } from "@/components/atoms/a-select/a-select";
import { ROUTES } from "@/lib/configs";
import {
  useCreateGraphicQueries,
  useGraphicListQuery,
  useGraphicPointStatusQueries,
  useGraphicQuery,
} from "@/services/hooks/use-graphic";
import { GraphicEditMode, GraphicItemType } from "@/types";

const BASE_WIDTH = 1600;
const BASE_HEIGHT = 740;

export function OGraphicScreen() {
  const { t } = useTranslation("graphic");
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const canvasRef = useRef<HTMLDivElement>(null);

  const { data: dataGraphicList } = useGraphicListQuery();

  const graphicListOptions = useMemo(() => {
    if (!dataGraphicList) return [];
    return dataGraphicList.map((item) => ({
      label: item.graphicName,
      value: String(item.graphicId),
    }));
  }, [dataGraphicList]);
  const graphicObjectId = Number(searchParams.get("grid")) || Number(graphicListOptions[0]?.value);
  const { data } = useGraphicQuery(graphicObjectId);
  const dataGraphicObject = useMemo(() => {
    if (!data) return null;
    return data.map((item) => mapGraphicObjectResponse(item));
  }, [data]);
  const hasCallApiGraph = useMemo(() => {
    return dataGraphicObject?.some((item) => item.graphicItemId === GraphicItemType.GRAPH) ?? false;
  }, [dataGraphicObject]);

  const hasCallApiPoint = useMemo(() => {
    return (
      dataGraphicObject?.some((item) => item.graphicItemId === GraphicItemType.POINT_MONITOR) ??
      false
    );
  }, [dataGraphicObject]);

  const dataGraphicObjectFilter = useMemo(() => {
    return (
      dataGraphicObject?.filter(
        (item) => item.graphicItemId === GraphicItemType.POINT_MONITOR && item.graphicId !== null,
      ) ?? []
    );
  }, [dataGraphicObject]);

  const dataCreateGraphicFilter = useMemo(() => {
    return (
      dataGraphicObject?.filter(
        (item) => item.graphicItemId === GraphicItemType.GRAPH && item.graphicId !== null,
      ) ?? []
    );
  }, [dataGraphicObject]);

  const graphicCreateGraphicParams = useMemo(() => {
    return dataCreateGraphicFilter.map((item) => ({
      graphicId: item.graphicId,
      graphicObjectId: item.graphicObjectId,
    }));
  }, [dataCreateGraphicFilter]);

  const createGraphicQueries = useCreateGraphicQueries(graphicCreateGraphicParams, hasCallApiGraph);

  const graphicPointStatusParams = useMemo(() => {
    return dataGraphicObjectFilter.map((item) => ({
      graphicId: item.graphicId,
      graphicObjectId: item.graphicObjectId,
    }));
  }, [dataGraphicObjectFilter]);

  const createPointStatusQueries = useGraphicPointStatusQueries(
    graphicPointStatusParams,
    hasCallApiPoint,
  );

  // Fix object overflow
  useEffect(() => {
    if (!canvasRef.current) return;
    const objects = canvasRef.current.querySelectorAll<HTMLElement>(".object");

    objects.forEach((el) => {
      const x = BASE_WIDTH - (el.offsetWidth + el.offsetLeft);
      if (x < 0) {
        el.style.left = `${el.offsetLeft + x}px`;
      }

      const y = BASE_HEIGHT - (el.offsetHeight + el.offsetTop);
      if (y < 0) {
        el.style.top = `${el.offsetTop + y}px`;
      }
    });
  }, [dataGraphicObject]);

  return (
    <div className="flex h-full w-full flex-col gap-4">
      {/* Select */}
      <div className="rounded-lg bg-white p-4 shadow-sm">
        <div className="max-w-sm">
          <ASelect
            label={t("selected.label")}
            value={String(graphicObjectId)}
            options={graphicListOptions}
            onChange={(val) => {
              navigate(`${ROUTES.DASHBOARD.GRAPHIC.VIEW}?grid=${val}`);
            }}
            className="w-full"
            classNames={{
              label: "bg-white",
            }}
          />
        </div>
      </div>

      <div className="rounded-lg bg-white shadow-sm overflow-auto p-2">
        <div
          ref={canvasRef}
          style={{
            width: BASE_WIDTH,
            height: BASE_HEIGHT,
            position: "relative",
          }}
        >
          {dataGraphicObject?.map((item) => (
            <GraphicRenderer key={item.graphicObjectId} item={item} mode={GraphicEditMode.VIEW} />
          ))}

          <OGraphicScreenChartRenderer
            dataGraphicObjects={dataCreateGraphicFilter}
            dataGraphics={createGraphicQueries.data}
          />

          <PointStatusLayer
            dataPointStatus={createPointStatusQueries.data}
            dataGraphicObjects={dataGraphicObjectFilter}
          />
        </div>
      </div>
    </div>
  );
}
