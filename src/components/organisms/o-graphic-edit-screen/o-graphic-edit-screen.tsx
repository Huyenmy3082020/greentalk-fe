"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryStates } from "nuqs";
import { useEffect, useMemo, useRef } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router";

import { mapGraphicObjectResponse } from "../o-graphic-screen/o-graphic-helper";
import { GraphicRenderer } from "../o-graphic-screen/o-graphic-render";
import { LinkableGraphicWrapper } from "../o-graphic-screen/o-graphic-screen-chart-render-link";

import { DraggableWrapper } from "./o-graphic-draggable-wrapper";
import { OGraphicEditActions } from "./o-graphic-edit-actions";
import { OGraphicEditForm } from "./o-graphic-edit-form";
import { GraphicChart } from "./o-graphic-edit-screen-chart";
import { GraphicPointValue } from "./o-graphic-edit-screen-point";
import { createGraphicFormSchema, type GraphicFormData } from "./o-graphic-edit-screnn-schema";

import { AButton } from "@/components/atoms/a-button";
import { searchParams } from "@/lib/configs";
import {
  useGetGraphicPointQuery,
  useGraphicQuery,
  useRegisterGraphicMutation,
  useSaveGraphicIndexPointMutation,
} from "@/services/hooks/use-graphic";
import { GraphicEditMode, GraphicItemType, type GraphicSavePointIndexRequest } from "@/types";

const CANVAS_WIDTH = 1600;
const CANVAS_HEIGHT = 740;
export function OGraphicEditScreen() {
  const canvasRef = useRef<HTMLDivElement>(null);
  const [params] = useQueryStates(searchParams);
  const { t } = useTranslation("graphic");

  const { data } = useGraphicQuery(Number(params.grid));
  const location = useLocation();
  const graphicFromList = location.state?.graphic;
  const { create } = useRegisterGraphicMutation();

  useEffect(() => {
    if (params.grid) return;

    const registerGraph = async () => {
      await create({
        graphicName: t("newGraphicName") as string,
      });
    };

    registerGraph();
  }, [params.grid, create, t]);

  const schema = createGraphicFormSchema(t);
  const form = useForm<GraphicFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      graphicName: "",
      displayOrder: "",
      popupEnabled: false,
    },
    mode: "onChange",
  });

  useEffect(() => {
    if (!graphicFromList) return;

    form.reset({
      graphicName: graphicFromList.graphicName,
      displayOrder: graphicFromList.sortNo,
      popupEnabled: graphicFromList.displayFlg,
    });
  }, [graphicFromList, form]);
  const dataGraphicObject = useMemo(() => data?.map(mapGraphicObjectResponse) ?? [], [data]);
  const hasCallApiPoint = useMemo(() => {
    return (
      dataGraphicObject?.some((item) => item.graphicItemId === GraphicItemType.POINT_MONITOR) ??
      false
    );
  }, [dataGraphicObject]);

  const { data: dataGraphicPointList } = useGetGraphicPointQuery(hasCallApiPoint);
  // const onSubmit = (formData: GraphicFormData) => {
  // };
  const { updatePosition } = useSaveGraphicIndexPointMutation();
  const handlePositionChange = (
    graphicObjectId: number,
    x: number,
    y: number,
    graphicId: number,
  ) => {
    const payload: GraphicSavePointIndexRequest = {
      graphicId,
      xpoint: x,
      ypoint: y,
      graphicObjectId,
    };
    updatePosition(payload);
  };

  const dataPointStatusFilter = useMemo(() => {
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

  return (
    // <form onSubmit={form.handleSubmit(onSubmit)} className="flex h-full w-full gap-6">
    <form className="flex h-full w-full gap-6">
      <div className="flex-3 min-w-0">
        <div className="h-full rounded-xl bg-white p-6 overflow-auto">
          <div
            ref={canvasRef}
            className="relative bg-white"
            style={{
              width: CANVAS_WIDTH,
              height: CANVAS_HEIGHT,
            }}
          >
            {dataGraphicObject?.map((item) => (
              <GraphicRenderer
                key={item.graphicObjectId}
                item={item}
                mode={GraphicEditMode.EDIT}
                onPositionChange={(graphicObjectId, x, y, graphicId) => {
                  handlePositionChange(graphicObjectId, x, y, graphicId);
                }}
              />
            ))}{" "}
            {dataPointStatusFilter?.map((point) => (
              <LinkableGraphicWrapper type={GraphicEditMode.EDIT} obj={point}>
                <DraggableWrapper
                  key={point.graphicObjectId}
                  x={point.xpoint}
                  y={point.ypoint}
                  zIndex={point.stackingOrder}
                  onDragEnd={(x, y) =>
                    handlePositionChange(point.graphicObjectId, x, y, point.graphicId)
                  }
                >
                  <GraphicPointValue
                    dataGraphicObjects={[point]}
                    dataGraphicList={dataGraphicPointList}
                  />
                </DraggableWrapper>
              </LinkableGraphicWrapper>
            ))}{" "}
            {dataCreateGraphicFilter?.map((point) => (
              <LinkableGraphicWrapper type={GraphicEditMode.EDIT} obj={point}>
                <DraggableWrapper
                  key={point.graphicObjectId}
                  x={point.xpoint}
                  zIndex={point.stackingOrder}
                  y={point.ypoint}
                  onDragEnd={(x, y) =>
                    handlePositionChange(point.graphicObjectId, x, y, point.graphicId)
                  }
                >
                  <GraphicChart dataGraphicObjects={[point]} />
                </DraggableWrapper>
              </LinkableGraphicWrapper>
            ))}
          </div>
        </div>
      </div>

      {/* RIGHT - Control Panel */}
      <div className="flex-[0.8] flex flex-col gap-5">
        {/* Form */}
        <OGraphicEditForm form={form} />

        {/* Action Buttons */}
        <OGraphicEditActions />

        {/* Submit */}
        <div className="flex justify-end mt-10">
          <AButton type="submit" variant="outline" className="w-1/2">
            {t("editScreen.backToList")}
          </AButton>
        </div>
      </div>
    </form>
  );
}
