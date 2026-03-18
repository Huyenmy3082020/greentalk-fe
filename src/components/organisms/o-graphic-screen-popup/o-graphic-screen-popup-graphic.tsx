"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import React, { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { SizeSettingSection } from "./action/o-graphic-screen-popup-size-setting";
import { getTimeOptions } from "./helper/o-graphic-screen-popup-graph-helper";
import { AGenericModal } from "./o-graphic-screen-popup-render";
import { createGraphSchema, type GraphFormData } from "./schema/o-graphic-graph-schema";

import type { AMultiSelectOption } from "@/components/atoms/a-multi-select";

import { AButton } from "@/components/atoms/a-button";
import { ASelect } from "@/components/atoms/a-select";
import { Subtitle1 } from "@/components/atoms/a-typography";
import {
  useGraphicLinkMasterQuery,
  useGraphicListGraphQuery,
  usePointGraphQuery,
  usePointGraphUnitQuery,
  useSaveGraphicObjectMutation,
} from "@/services/hooks/use-graphic";
import { GraphicItemType, GraphicPopupType, LabelClassName, type GraphicObject } from "@/types";

interface Props {
  open: boolean;
  onClose: () => void;
  graphicId: number;
  type?: GraphicPopupType;
  obj?: GraphicObject;
}
export function GraphModal({ open, onClose, graphicId, obj, type }: Props) {
  const { t } = useTranslation("graphic");

  const { data } = useGraphicListGraphQuery(open);

  const graphList: AMultiSelectOption[] = useMemo(() => {
    return (
      data?.map((item) => ({
        value: item?.graphId?.toString(),
        label: item?.graphName,
      })) ?? []
    );
  }, [data]);
  const { data: dataLinkMaster } = useGraphicLinkMasterQuery({ graphicId }, open);

  const linkMaster: AMultiSelectOption[] = useMemo(() => {
    return (
      dataLinkMaster?.map((item) => {
        if (item.menuItemId === null) {
          return {
            value: item.linkId.toString(),
            label: item.graphicName,
          };
        }

        return {
          value: item.linkId.toString(),
          label: item.menuItemName,
        };
      }) ?? []
    );
  }, [dataLinkMaster]);
  const [graphType, setGraphType] = useState<number>(0);
  const [pointId, setPointId] = useState<number>(0);
  const { data: dataPointGraph } = usePointGraphQuery(graphType, open && !!graphType);
  const { data: dataPointGraphUnit } = usePointGraphUnitQuery(graphType, pointId, !!pointId);

  const unitOptions: AMultiSelectOption[] = useMemo(() => {
    return (
      dataPointGraphUnit?.map((item) => ({
        label: item.pointName,
        value: item.pointId.toString(),
      })) ?? []
    );
  }, [dataPointGraphUnit]);
  const pointOptions: AMultiSelectOption[] = useMemo(() => {
    return (
      dataPointGraph?.map((item) => ({
        label: item.pointName,
        value: item.pointId.toString(),
      })) ?? []
    );
  }, [dataPointGraph]);

  const isTimeGraph = graphType === 3 || graphType === 4 || graphType === 5;
  const [point1, setPoint1] = useState("-1");

  const [point2, setPoint2] = useState<string | null>(null);
  const [point3, setPoint3] = useState<string | null>(null);
  const [point4, setPoint4] = useState<string | null>(null);
  const [point5, setPoint5] = useState<string | null>(null);
  const [time1, setTime1] = useState("0");
  const [time2, setTime2] = useState("0");
  const [time3, setTime3] = useState("0");
  const [time4, setTime4] = useState("0");
  const [time5, setTime5] = useState("0");
  const isEdit = type === "edit";

  React.useEffect(() => {
    if (!open || isEdit) return;

    if (graphList.length > 0 && graphType === 0) {
      setGraphType(Number(graphList[0].value));
    }
  }, [open, isEdit, graphList, graphType]);

  React.useEffect(() => {
    if (!open || isEdit) return;

    if (pointOptions.length > 0 && point1 === "-1") {
      const firstPoint = pointOptions[0].value;

      setPoint1(firstPoint);
      setPointId(Number(firstPoint));
    }
  }, [open, isEdit, pointOptions, point1]);
  const [linkSetting, setLinkSetting] = useState<string | null>(null);

  const { saveGraphicObject } = useSaveGraphicObjectMutation();

  const timeOptions = useMemo(() => getTimeOptions(graphType, t), [graphType, t]);
  const schema = createGraphSchema(t);

  const form = useForm<GraphFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      width: "500",
      height: "500",
    },
    mode: "onChange",
  });

  const resetSubPoints = () => {
    setPoint2(null);
    setPoint3(null);
    setPoint4(null);
    setPoint5(null);

    setTime2("0");
    setTime3("0");
    setTime4("0");
    setTime5("0");
  };

  const resetAllGraphPoints = () => {
    setPoint1("-1");
    setPoint2(null);
    setPoint3(null);
    setPoint4(null);
    setPoint5(null);

    setPointId(0);

    setTime1("0");
    setTime2("0");
    setTime3("0");
    setTime4("0");
    setTime5("0");
  };
  const handleSubmit = form.handleSubmit(async (formData) => {
    await saveGraphicObject({
      graphicItemId: GraphicItemType.GRAPH,
      graphicObjectId: obj?.graphicObjectId,
      graphicId: graphicId,
      graphId: Number(graphType),
      width: Number(formData.width),
      height: Number(formData.height),

      pointId1: Number(point1),
      pointId2: Number(point2),
      pointId3: Number(point3),
      pointId4: Number(point4),
      pointId5: Number(point5),

      pointDate1: Number(time1),
      pointDate2: Number(time2),
      pointDate3: Number(time3),
      pointDate4: Number(time4),
      pointDate5: Number(time5),
      linkId: linkSetting ? Number(linkSetting) : undefined,
    });

    onClose();
  });

  React.useEffect(() => {
    if (!open) return;
    if (type === GraphicPopupType.EDIT && obj) {
      form.reset({
        width: obj.width?.toString() ?? "500",
        height: obj.height?.toString() ?? "500",
      });

      setGraphType(obj.graphId ?? 0);

      setPoint1(obj.pointId1 ? String(obj.pointId1) : "-1");
      setPoint2(obj.pointId2 ? String(obj.pointId2) : null);
      setPoint3(obj.pointId3 ? String(obj.pointId3) : null);
      setPoint4(obj.pointId4 ? String(obj.pointId4) : null);
      setPoint5(obj.pointId5 ? String(obj.pointId5) : null);

      setPointId(obj.pointId1 ?? 0);

      setTime1(obj.pointDate1?.toString() ?? "0");
      setTime2(obj.pointDate2?.toString() ?? "0");
      setTime3(obj.pointDate3?.toString() ?? "0");
      setTime4(obj.pointDate4?.toString() ?? "0");
      setTime5(obj.pointDate5?.toString() ?? "0");

      setLinkSetting(obj.linkId ? String(obj.linkId) : null);

      return;
    }

    form.reset({
      width: "500",
      height: "500",
    });

    setGraphType(0);
    resetSubPoints();
    setLinkSetting(null);
  }, [open, type, obj, form]);
  return (
    <AGenericModal
      open={open}
      onClose={onClose}
      title={t("graphic.title")}
      footer={
        <>
          <AButton variant="outline" onClick={onClose}>
            {t("graphic.button.cancel")}
          </AButton>

          <AButton onClick={handleSubmit}>{t("graphic.button.save")}</AButton>
        </>
      }
    >
      <div className="flex flex-col gap-6 w-full">
        {/* graph type */}
        <ASelect
          label={t("graphic.label.graphType")}
          placeholder={t("graphic.label.graphType")}
          value={graphType.toString()}
          onChange={(v) => {
            setGraphType(Number(v));
            resetAllGraphPoints();
          }}
          options={graphList}
        />

        {/* width height */}

        <SizeSettingSection
          control={form.control}
          widthName="width"
          heightName="height"
          widthLabel={t("graphic.label.graphWidth")}
          heightLabel={t("graphic.label.graphHeight")}
          showExpandable={false}
        />

        <div className="bg-slate-50 rounded-lg p-4">
          <div className="grid grid-cols-[120px_1px_1fr] gap-6">
            <Subtitle1 className="text-sm ">{t("graphic.label.point")}</Subtitle1>
            <div className="w-px bg-gray-300" />

            <div className="flex flex-col gap-4">
              {/* point1 */}
              <div className={`grid ${isTimeGraph ? "grid-cols-2" : "grid-cols-1"} gap-4`}>
                <ASelect
                  label={t("graphic.label.point1")}
                  placeholder={t("graphic.label.point1")}
                  value={point1}
                  onChange={(v) => {
                    setPoint1(v);
                    setPointId(Number(v));
                    resetAllGraphPoints();
                  }}
                  options={pointOptions}
                  classNames={{
                    label: LabelClassName.label,
                  }}
                />

                {isTimeGraph && (
                  <ASelect
                    label={t("graphic.label.time")}
                    value={time1}
                    onChange={(v) => setTime1(v)}
                    options={timeOptions}
                    classNames={{
                      label: LabelClassName.label,
                    }}
                    clearable
                  />
                )}
              </div>

              {/* point2 */}
              <div className={`grid ${isTimeGraph ? "grid-cols-2" : "grid-cols-1"} gap-4`}>
                <ASelect
                  label={t("graphic.label.point2")}
                  placeholder={t("graphic.label.point2")}
                  value={point2}
                  onChange={(v) => setPoint2(v)}
                  clearable
                  options={unitOptions}
                  classNames={{
                    label: LabelClassName.label,
                  }}
                />

                {isTimeGraph && (
                  <ASelect
                    label={t("graphic.label.time")}
                    placeholder={t("graphic.label.time")}
                    value={time2}
                    onChange={(v) => setTime2(v)}
                    options={timeOptions}
                    classNames={{
                      label: LabelClassName.label,
                    }}
                    clearable
                  />
                )}
              </div>

              {/* point3 */}
              <div className={`grid ${isTimeGraph ? "grid-cols-2" : "grid-cols-1"} gap-4`}>
                <ASelect
                  label={t("graphic.label.point3")}
                  placeholder={t("graphic.label.point3")}
                  clearable
                  value={point3}
                  onChange={(v) => setPoint3(v)}
                  options={unitOptions}
                  classNames={{
                    label: LabelClassName.label,
                  }}
                />

                {isTimeGraph && (
                  <ASelect
                    label={t("graphic.label.time")}
                    placeholder={t("graphic.label.time")}
                    value={time3}
                    onChange={(v) => setTime3(v)}
                    options={timeOptions}
                    classNames={{
                      label: LabelClassName.label,
                    }}
                    clearable
                  />
                )}
              </div>

              {/* point4 */}
              <div className={`grid ${isTimeGraph ? "grid-cols-2" : "grid-cols-1"} gap-4`}>
                <ASelect
                  label={t("graphic.label.point4")}
                  placeholder={t("graphic.label.point4")}
                  value={point4}
                  onChange={(v) => setPoint4(v)}
                  options={unitOptions}
                  classNames={{
                    label: "bg-slate-50",
                  }}
                  clearable
                />

                {isTimeGraph && (
                  <ASelect
                    label={t("graphic.label.time")}
                    placeholder={t("graphic.label.time")}
                    value={time4}
                    clearable
                    onChange={(v) => setTime4(v)}
                    options={timeOptions}
                    classNames={{
                      label: LabelClassName.label,
                    }}
                  />
                )}
              </div>

              {/* point5 */}
              <div className={`grid ${isTimeGraph ? "grid-cols-2" : "grid-cols-1"} gap-4`}>
                <ASelect
                  label={t("graphic.label.point5")}
                  placeholder={t("graphic.label.point5")}
                  value={point5}
                  onChange={(v) => setPoint5(v)}
                  options={unitOptions}
                  clearable
                  classNames={{
                    label: LabelClassName.label,
                  }}
                />

                {isTimeGraph && (
                  <ASelect
                    label={t("graphic.label.time")}
                    placeholder={t("graphic.label.time")}
                    value={time5}
                    onChange={(v) => setTime5(v)}
                    options={timeOptions}
                    clearable
                    classNames={{
                      label: LabelClassName.label,
                    }}
                  />
                )}
              </div>
            </div>
          </div>
        </div>

        {/* link */}
        <ASelect
          label={t("text.label.linkSetting")}
          value={linkSetting}
          onChange={(v) => setLinkSetting(v)}
          options={linkMaster}
          placeholder={t("text.label.linkSetting")}
          clearable
        />
      </div>
    </AGenericModal>
  );
}
