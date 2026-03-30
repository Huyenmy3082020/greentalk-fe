"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryStates } from "nuqs";
import { useEffect, useMemo, useRef } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useLocation, useNavigate } from "react-router";

import { mapGraphicObjectResponse } from "../o-graphic-screen/o-graphic-helper";
import { GraphicRenderer } from "../o-graphic-screen/o-graphic-render";
import { LinkableGraphicWrapper } from "../o-graphic-screen/o-graphic-screen-chart-render-link";

import { OGraphicDraggableWrapper } from "./o-graphic-draggable-wrapper";
import { OGraphicEditActions } from "./o-graphic-edit-actions";
import { OGraphicEditForm } from "./o-graphic-edit-form";
import { OGraphicEditChart } from "./o-graphic-edit-screen-chart";
import { OGraphicPointValue } from "./o-graphic-edit-screen-point";
import { createGraphicFormSchema, type GraphicFormData } from "./o-graphic-edit-screnn-schema";

import { AButton } from "@/components/atoms/a-button";
import { QUERY_KEYS, ROUTES, searchParams } from "@/lib/configs";
import { queryClient } from "@/providers/query-client";
import {
  useGetGraphicPointQuery,
  useGraphicListQuery,
  useGraphicQuery,
  useSaveGraphicIndexPointMutation,
} from "@/services/hooks/use-graphic";
import { GraphicEditMode, GraphicItemType, type GraphicSavePointIndexRequest } from "@/types";

const CANVAS_WIDTH = 1600;
const CANVAS_HEIGHT = 740;
export function OGraphicEditScreen() {
  const canvasRef = useRef<HTMLDivElement>(null);
  const [params] = useQueryStates(searchParams);
  const { t } = useTranslation("graphic");

  const location = useLocation();
  const dataRegister = location.state;
  const graphicId = params.grid ? Number(params.grid) : dataRegister?.graphicId;
  const { data } = useGraphicQuery(graphicId);
  const { data: dataGraphicList } = useGraphicListQuery({
    graphicId: graphicId,
    isSearch: true,
  });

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
  const hasInitRef = useRef(false);

  useEffect(() => {
    if (!dataGraphicList?.length) return;
    if (hasInitRef.current) return;

    hasInitRef.current = true;

    const firstGraphic = dataGraphicList[0];

    form.reset({
      graphicName: firstGraphic.graphicName,
      displayOrder: String(firstGraphic.sortNo),
      popupEnabled: firstGraphic.displayFlg === "0",
    });
  }, [dataGraphicList, form]);

  const dataGraphicObject = useMemo(() => data?.map(mapGraphicObjectResponse) ?? [], [data]);
  const hasCallApiPoint = useMemo(() => {
    return (
      dataGraphicObject?.some((item) => item.graphicItemId === GraphicItemType.POINT_MONITOR) ??
      false
    );
  }, [dataGraphicObject]);

  const { data: dataGraphicPointList } = useGetGraphicPointQuery(hasCallApiPoint);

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

  const navigate = useNavigate();
  const handleBackToList = async () => {
    await queryClient.refetchQueries({
      queryKey: QUERY_KEYS.GRAPHIC.GET_LIST(),
      exact: false,
    });
    navigate(ROUTES.DASHBOARD.GRAPHIC.LIST);
  };
  return (
    <div className="flex h-full w-full items-stretch gap-2">
      {/* Left */}
      <div className="flex-3 min-w-0">
        <div className="h-full  bg-white overflow-auto">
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
            ))}

            {dataPointStatusFilter?.map((point) => (
              <LinkableGraphicWrapper
                key={point.graphicObjectId}
                type={GraphicEditMode.EDIT}
                obj={point}
              >
                <OGraphicDraggableWrapper
                  x={point.xpoint}
                  y={point.ypoint}
                  zIndex={point.stackingOrder}
                  onDragEnd={(x, y) =>
                    handlePositionChange(point.graphicObjectId, x, y, point.graphicId)
                  }
                >
                  <OGraphicPointValue
                    dataGraphicObjects={[point]}
                    dataGraphicList={dataGraphicPointList}
                  />
                </OGraphicDraggableWrapper>
              </LinkableGraphicWrapper>
            ))}

            {dataCreateGraphicFilter?.map((point) => (
              <LinkableGraphicWrapper
                key={point.graphicObjectId}
                type={GraphicEditMode.EDIT}
                obj={point}
                zIndex={point.stackingOrder}
              >
                <OGraphicDraggableWrapper
                  x={point.xpoint}
                  zIndex={point.stackingOrder}
                  y={point.ypoint}
                  onDragEnd={(x, y) =>
                    handlePositionChange(point.graphicObjectId, x, y, point.graphicId)
                  }
                >
                  <OGraphicEditChart dataGraphicObjects={[point]} />
                </OGraphicDraggableWrapper>
              </LinkableGraphicWrapper>
            ))}
          </div>
        </div>
      </div>

      {/* Right */}
      <div className="flex-[0.8] flex h-full flex-col">
        <div className="flex flex-col gap-5">
          {/* Form */}
          <OGraphicEditForm form={form} graphicId={graphicId} />

          {/* Action Buttons */}
          <OGraphicEditActions graphicId={graphicId} />
        </div>

        {/* Back button pinned to bottom */}
        <div className="mt-auto pt-5 flex flex-col lg:flex-row lg:justify-end gap-3">
          <AButton
            type="button"
            variant="outline"
            className="text-center px-4 py-2"
            onClick={handleBackToList}
          >
            {t("editScreen.backToList")}
          </AButton>
        </div>
      </div>
    </div>
  );
}
