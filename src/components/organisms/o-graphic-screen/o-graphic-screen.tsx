"use client";

import React, { useMemo } from "react";
import { useTranslation } from "react-i18next";

import { mapGraphicObjectResponse } from "./o-graphic-helper";
import { GraphicRenderer } from "./o-graphic-render";
import { OGraphicScreenChartRenderer } from "./o-graphic-screen-chart/o-graphic-screen-render-chart";
import { PointStatusLayer } from "./o-point-graphic-layer";

import { ASelect } from "@/components/atoms/a-select";
import {
  useCreateGraphicQueries,
  useGraphicListQuery,
  useGraphicPointStatusQueries,
  useGraphicQuery,
} from "@/services/hooks/use-graphic";
import { GraphicItemType } from "@/types";

export function OGraphicScreen() {
  const { t } = useTranslation("graphic");
  const [graphicObjectId, setGraphicObjectId] = React.useState<number>(1);
  const { data } = useGraphicQuery(graphicObjectId);
  const dataGraphicObject = useMemo(() => {
    if (!data) return null;
    return data.map((item) => mapGraphicObjectResponse(item));
  }, [data]);

  const { data: dataGraphicList } = useGraphicListQuery();
  const graphicListOptions = useMemo(() => {
    if (!dataGraphicList) return [];
    return dataGraphicList.map((item) => ({
      label: item.graphicName,
      value: String(item.graphicId),
    }));
  }, [dataGraphicList]);

  const hasType4 = useMemo(() => {
    if (!dataGraphicObject) return false;
    return dataGraphicObject.some((item) => item.graphicItemId === GraphicItemType.GRAPH);
  }, [dataGraphicObject]);
  const hasType6 = useMemo(() => {
    if (!dataGraphicObject) return false;
    return dataGraphicObject.some((item) => item.graphicItemId === GraphicItemType.POINT_MONITOR);
  }, [dataGraphicObject]);
  const dataGraphicObjectFilter = useMemo(() => {
    if (!dataGraphicObject) return [];

    return dataGraphicObject.filter(
      (item) => item.graphicItemId === GraphicItemType.POINT_MONITOR && item.graphicId !== null,
    );
  }, [dataGraphicObject]);

  const dataCreateGraphicFilter = useMemo(() => {
    if (!dataGraphicObject) return [];

    return dataGraphicObject.filter(
      (item) => item.graphicItemId === GraphicItemType.GRAPH && item.graphicId !== null,
    );
  }, [dataGraphicObject]);

  const graphicCreateGraphicParams = useMemo(() => {
    return dataCreateGraphicFilter.map((item) => ({
      graphicId: item.graphicId,
      graphicObjectId: item.graphicObjectId,
    }));
  }, [dataCreateGraphicFilter]);

  const createGraphicQueries = useCreateGraphicQueries(graphicCreateGraphicParams, hasType4);

  const graphicPointStatusParams = useMemo(() => {
    return dataGraphicObjectFilter.map((item) => ({
      graphicId: item.graphicId,
      graphicObjectId: item.graphicObjectId,
    }));
  }, [dataGraphicObjectFilter]);

  const createPointStatusQueries = useGraphicPointStatusQueries(graphicPointStatusParams, hasType6);
  console.log("hasType4", hasType4);
  console.log("hasType6", hasType6);
  return (
    <div className="flex h-full w-full flex-col gap-4">
      {/* Select */}
      <div className="rounded-lg bg-white p-4 shadow-sm">
        <div className="max-w-sm">
          <ASelect
            label={t("selected.label")}
            value={String(graphicObjectId)}
            options={graphicListOptions}
            onChange={(val) => setGraphicObjectId(Number(val))}
            className="w-full"
            clearable
          />
        </div>
      </div>

      <div className="relative h-[800px] rounded-lg bg-white shadow-sm overflow-hidden p-8">
        <div className="relative w-full h-full">
          {dataGraphicObject?.map((item) => (
            <GraphicRenderer key={item.graphicObjectId} item={item} />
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
