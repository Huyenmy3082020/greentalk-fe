"use client";

import React, { useMemo } from "react";
import { useTranslation } from "react-i18next";

import { mapGraphicObjectResponse } from "./o-graphic-helper";
import { GraphicRenderer } from "./o-graphic-render";
import { PointStatusLayer } from "./o-point-graphic-layer";

import { ASelect } from "@/components/atoms/a-select";
import {
  useGraphicListQuery,
  useGraphicPointStatusQuery,
  useGraphicQuery,
} from "@/services/hooks/use-graphic";
import { GraphicItemType } from "@/types";

export function OGraphicScreen() {
  const { t } = useTranslation("graphic");
  const [graphicId, setGraphicId] = React.useState<number>(1);
  const { data } = useGraphicQuery(graphicId);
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
    return dataGraphicObject.some((item) => item.graphicItemId === GraphicItemType.POINT_MONITOR);
  }, [dataGraphicObject]);

  const { data: pointStatusData } = useGraphicPointStatusQuery(
    {
      graphicId,
      graphicObjectId: 1,
    },
    hasType4,
  );
  return (
    <div className="flex h-full w-full flex-col gap-4">
      {/* Select */}
      <div className="rounded-lg bg-white p-4 shadow-sm">
        <div className="max-w-sm">
          <ASelect
            label={t("selected.label")}
            value={String(graphicId)}
            options={graphicListOptions}
            onChange={(val) => setGraphicId(Number(val))}
            className="w-full"
            clearable
          />
        </div>
      </div>

      <div className="relative h-[800px] rounded-lg bg-white shadow-sm overflow-hidden p-16">
        <div className="relative w-full h-full">
          {dataGraphicObject?.map((item) => (
            <GraphicRenderer key={item.graphicObjectId} item={item} />
          ))}
        </div>
        {pointStatusData && <PointStatusLayer data={pointStatusData} />}
      </div>
    </div>
  );
}
