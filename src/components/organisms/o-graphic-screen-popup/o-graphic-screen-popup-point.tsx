"use client";

import React, { useState } from "react";
import { useTranslation } from "react-i18next";

import { getPointType } from "../o-graphic-edit-screen/o-graphic-helper";

import { COLOR_OPTIONS, TEXT_SIZE_OPTIONS } from "./o-graphic-screen-popup-color";
import { AExpandableSetting } from "./o-graphic-screen-popup-expandable";
import { AGenericModal } from "./o-graphic-screen-popup-render";

import type { AMultiSelectOption } from "@/components/atoms/a-multi-select";

import { AButton } from "@/components/atoms/a-button";
import { ACheckbox } from "@/components/atoms/a-checkbox";
import { ARadio, ARadioItem } from "@/components/atoms/a-radio";
import { ASelect } from "@/components/atoms/a-select";
import { Content1, Subtitle1 } from "@/components/atoms/a-typography";
import {
  useGetGraphicPointQuery,
  useGraphicLinkMasterQuery,
  useSaveGraphicObjectMutation,
} from "@/services/hooks/use-graphic";
import { useGraphicTemplateListQuery } from "@/services/hooks/use-graphic-template";
import { GraphicItemType, type GraphicObject, type GraphicPopupType } from "@/types";

interface Props {
  open: boolean;
  onClose: () => void;
  graphicId: number;
  type?: GraphicPopupType;
  obj?: GraphicObject;
}

export function PointModal({ open, onClose, graphicId, type, obj }: Props) {
  const { t } = useTranslation("graphic");

  const { data } = useGraphicLinkMasterQuery({ graphicId }, open);

  const linkMaster: AMultiSelectOption[] = React.useMemo(() => {
    return (
      data?.map((item) => {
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
  }, [data]);

  const [border, setBorder] = useState(true);
  const [borderColor, setBorderColor] = useState(COLOR_OPTIONS[3].value);
  const [borderType, setBorderType] = useState("1");

  const [analogValue, setAnalogValue] = useState(true);
  const [cumulativeValue, setCumulativeValue] = useState(false);
  const [lastTimeCumulativeDifferentialValue, setLastTimeCumulativeDifferentialValue] =
    useState(false);
  const [oneHourDifferentialCumulativeValue, setOneHourDifferentialCumulativeValue] =
    useState(false);
  const [oneDayDifferentialCumulativeValue, setOneDayDifferentialCumulativeValue] = useState(false);
  const [demandForecastValue, setDemandForecastValue] = useState(false);
  const [demandTargetValue, setDemandTargetValue] = useState(false);

  const { data: dataGraphicPointList } = useGetGraphicPointQuery(true);

  const dataPointList = React.useMemo(() => {
    if (!dataGraphicPointList || dataGraphicPointList?.length === 0) return [];
    return dataGraphicPointList?.map((item) => ({
      value: String(item.pointId),
      label: item.pointName,
    }));
  }, [dataGraphicPointList]);
  const { data: dataGraphicTemplate } = useGraphicTemplateListQuery();

  const dataGraphicTemplateList = React.useMemo(() => {
    if (!dataGraphicTemplate || dataGraphicTemplate?.length === 0) return [];
    return dataGraphicTemplate?.map((item) => ({
      value: String(item.templateId),
      label: String(item.templateName),
    }));
  }, [dataGraphicTemplate]);
  const [textColor, setTextColor] = useState(COLOR_OPTIONS[3].value);

  const [selectedTemplate, setSelectedTemplate] = useState<string>("");
  const [selectedPointId, setSelectedPointId] = useState<string>("");
  const [position, setPosition] = useState("1");
  const [textSize, setTextSize] = useState("12");

  const selectedPoint = React.useMemo(() => {
    if (!selectedPointId || !dataGraphicPointList) return undefined;

    return dataGraphicPointList.find((item) => String(item.pointId) === selectedPointId);
  }, [selectedPointId, dataGraphicPointList]);
  React.useEffect(() => {
    if (!selectedPointId && dataPointList.length > 0) {
      setSelectedPointId(dataPointList[0].value);
    }
  }, [dataPointList, selectedPointId]);
  const types = getPointType(selectedPoint);
  const { saveGraphicObject } = useSaveGraphicObjectMutation();

  const [linkSetting, setLinkSetting] = useState<string | null>(null);

  const getValueType = (): number => {
    if (types === 2) {
      return analogValue ? 1 : 0;
    }

    if (types === 3) {
      let valueType = 0;

      if (cumulativeValue) valueType += 8;
      if (lastTimeCumulativeDifferentialValue) valueType += 4;
      if (oneHourDifferentialCumulativeValue) valueType += 2;
      if (oneDayDifferentialCumulativeValue) valueType += 1;

      return valueType;
    }

    if (types === 4) {
      let valueType = 0;

      if (cumulativeValue) valueType += 32;
      if (lastTimeCumulativeDifferentialValue) valueType += 16;
      if (oneHourDifferentialCumulativeValue) valueType += 8;
      if (oneDayDifferentialCumulativeValue) valueType += 4;
      if (demandForecastValue) valueType += 2;
      if (demandTargetValue) valueType += 1;

      return valueType;
    }

    return 0;
  };
  const applyValueTypeToCheckboxes = (valueType: number, pointType: number) => {
    // reset trước
    setAnalogValue(false);
    setCumulativeValue(false);
    setLastTimeCumulativeDifferentialValue(false);
    setOneHourDifferentialCumulativeValue(false);
    setOneDayDifferentialCumulativeValue(false);
    setDemandForecastValue(false);
    setDemandTargetValue(false);

    if (pointType === 2) {
      // analog
      setAnalogValue(valueType === 1);
      return;
    }

    if (pointType === 3) {
      // bit mask: 8 4 2 1
      setCumulativeValue((valueType & 8) === 8);
      setLastTimeCumulativeDifferentialValue((valueType & 4) === 4);
      setOneHourDifferentialCumulativeValue((valueType & 2) === 2);
      setOneDayDifferentialCumulativeValue((valueType & 1) === 1);
      return;
    }

    if (pointType === 4) {
      // bit mask: 32 16 8 4 2 1
      setCumulativeValue((valueType & 32) === 32);
      setLastTimeCumulativeDifferentialValue((valueType & 16) === 16);
      setOneHourDifferentialCumulativeValue((valueType & 8) === 8);
      setOneDayDifferentialCumulativeValue((valueType & 4) === 4);
      setDemandForecastValue((valueType & 2) === 2);
      setDemandTargetValue((valueType & 1) === 1);
    }
  };
  React.useEffect(() => {
    if (!open || (!obj && type !== "edit")) return;

    setTextSize(obj?.fontSize?.toString() ?? "16");

    setTextColor(obj?.fontColor ?? COLOR_OPTIONS[3].value);
    setBorder(obj?.borderEnable === "1");
    setBorderColor(obj?.borderColor ?? COLOR_OPTIONS[3].value);
    setBorderType(obj?.borderType?.toString() ?? "1");
    setLinkSetting(obj?.linkId ? String(obj?.linkId) : null);
    setSelectedPointId(obj?.pointId1 ? String(obj?.pointId1) : "");
    setSelectedTemplate(obj?.template?.templateId ? String(obj?.template?.templateId) : "");
  }, [open, obj]);
  const handleSubmit = async () => {
    await saveGraphicObject({
      graphicId,
      graphicItemId: GraphicItemType.POINT_MONITOR,
      graphicObjectId: obj?.graphicObjectId,

      pointId1: Number(selectedPointId),
      templateId: Number(selectedTemplate),

      fontSize: Number(textSize),
      fontColor: textColor,

      borderEnable: border,
      borderColor: borderColor,
      borderType: Number(borderType),

      valueType: getValueType(),
      valuePosition: Number(position),

      linkId: linkSetting ? Number(linkSetting) : undefined,
    });

    onClose();
  };
  React.useEffect(() => {
    if (!open || type !== "edit" || !obj) return;
    if (!selectedPoint) return;

    const pointType = getPointType(selectedPoint);
    applyValueTypeToCheckboxes(obj.valueType ?? 0, pointType);
  }, [open, type, obj, selectedPoint]);
  return (
    <AGenericModal
      open={open}
      onClose={onClose}
      title={t("points.title")}
      footer={
        <>
          <AButton variant="outline" onClick={onClose}>
            {t("background.button.cancel")}
          </AButton>
          <AButton onClick={handleSubmit}>{t("background.button.save")}</AButton>
        </>
      }
    >
      <div className="flex w-full flex-col gap-6">
        {/* point */}
        <ASelect
          label={t("points.label.point")}
          options={dataPointList}
          value={selectedPointId}
          onChange={(value) => setSelectedPointId(value)}
        />

        {/* template */}
        <ASelect
          label={t("points.label.template")}
          options={dataGraphicTemplateList}
          value={selectedTemplate}
          onChange={(value) => setSelectedTemplate(value)}
        />

        {/* text options */}
        <div className="grid grid-cols-2 gap-6">
          <div className="flex items-end gap-2">
            <ASelect
              label={t("points.label.textSize")}
              placeholder={t("points.label.textSize")}
              options={TEXT_SIZE_OPTIONS}
              value={textSize}
              onChange={setTextSize}
            />
            <span className="pb-1 text-sm">px</span>
          </div>

          <ASelect
            label={t("points.label.textColor")}
            options={COLOR_OPTIONS}
            placeholder={t("points.label.textColor")}
            value={textColor}
            onChange={setTextColor}
          />
        </div>

        {/* border */}
        <AExpandableSetting
          title={t("points.label.border")}
          checked={border}
          onCheckedChange={setBorder}
        >
          <div className="flex items-end gap-8">
            <div className="flex w-full flex-col">
              <ASelect
                label={t("points.label.borderColor")}
                value={borderColor}
                onChange={setBorderColor}
                options={COLOR_OPTIONS}
                classNames={{
                  label: "bg-slate-50",
                }}
              />
            </div>

            <div className="w-px self-stretch bg-gray-300" />

            <div className="flex w-full flex-col">
              <ASelect
                label={t("points.label.borderType")}
                value={borderType}
                onChange={setBorderType}
                options={[
                  { label: t("points.label.borderTypes.solid"), value: "1" },
                  { label: t("points.label.borderTypes.dashed"), value: "2" },
                ]}
                classNames={{
                  label: "bg-slate-50",
                }}
              />
            </div>
          </div>
        </AExpandableSetting>

        {/* analog value */}
        <div className="space-y-2">
          <div className="grid grid-cols-2 gap-x-4 gap-y-2">
            {types === 2 && (
              <ACheckbox
                checked={analogValue}
                onCheckedChange={() => setAnalogValue(!analogValue)}
                label={t("points.label.analogValue")}
                className="size-5"
              />
            )}

            {(types === 3 || types === 4) && (
              <>
                <ACheckbox
                  checked={cumulativeValue}
                  onCheckedChange={() => setCumulativeValue(!cumulativeValue)}
                  className="size-5"
                  label={t("points.label.cumulativeValue")}
                />

                <ACheckbox
                  className="size-5"
                  checked={lastTimeCumulativeDifferentialValue}
                  onCheckedChange={() =>
                    setLastTimeCumulativeDifferentialValue(!lastTimeCumulativeDifferentialValue)
                  }
                  label={t("points.label.lastTimeCumulativeDifferentialValue")}
                />

                <ACheckbox
                  checked={oneHourDifferentialCumulativeValue}
                  className="size-5"
                  onCheckedChange={() =>
                    setOneHourDifferentialCumulativeValue(!oneHourDifferentialCumulativeValue)
                  }
                  label={t("points.label.oneHourDifferentialCumulativeValue")}
                />

                <ACheckbox
                  className="size-5"
                  checked={oneDayDifferentialCumulativeValue}
                  onCheckedChange={() =>
                    setOneDayDifferentialCumulativeValue(!oneDayDifferentialCumulativeValue)
                  }
                  label={t("points.label.oneDayDifferentialCumulativeValue")}
                />
              </>
            )}
            {types === 4 && (
              <>
                <ACheckbox
                  className="size-5"
                  checked={demandForecastValue}
                  onCheckedChange={() => setDemandForecastValue(!demandForecastValue)}
                  label={t("points.label.demandForecastValue")}
                />
                <ACheckbox
                  className="size-5"
                  checked={demandTargetValue}
                  onCheckedChange={() => setDemandTargetValue(!demandTargetValue)}
                  label={t("points.label.demandTargetValue")}
                />
              </>
            )}
          </div>
        </div>

        {/* display position */}
        {/* display position */}
        <div className="flex flex-col gap-2">
          <Subtitle1 className="text-sm">{t("points.label.displayPosition")}</Subtitle1>

          <ARadio
            value={position}
            onValueChange={setPosition}
            className="flex items-center gap-3"
            orientation="horizontal"
          >
            <ARadioItem value="1" className="p-2" />
            <Content1>{t("points.label.positions.top")}</Content1>

            <ARadioItem value="2" />
            <Content1>{t("points.label.positions.bottom")}</Content1>

            <ARadioItem value="3" />
            <Content1>{t("points.label.positions.left")}</Content1>

            <ARadioItem value="4" />
            <Content1>{t("points.label.positions.right")}</Content1>
          </ARadio>
        </div>
        {/* link */}
        <ASelect
          label={t("points.label.linkSetting")}
          options={linkMaster}
          value={linkSetting}
          onChange={setLinkSetting}
        />
      </div>
    </AGenericModal>
  );
}
