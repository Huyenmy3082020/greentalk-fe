"use client";

import React, { useState } from "react";
import { useTranslation } from "react-i18next";

import { getPointType } from "../o-graphic-edit-screen/o-graphic-helper";

import { BorderSettingSection } from "./action/o-graphic-screen-popup-border-setting";
import { COLOR_OPTIONS, TEXT_SIZE_OPTIONS } from "./o-graphic-screen-popup-color";
import { AGenericModal } from "./o-graphic-screen-popup-render";

import type { AMultiSelectOption } from "@/components/atoms/a-multi-select";

import { AButton } from "@/components/atoms/a-button";
import { ACheckbox } from "@/components/atoms/a-checkbox";
import { ARadio, ARadioItem } from "@/components/atoms/a-radio";
import { ASelect } from "@/components/atoms/a-select";
import { Content1, Subtitle1 } from "@/components/atoms/a-typography";
import { notification } from "@/lib/notification";
import {
  useGetGraphicPointQuery,
  useGraphicLinkMasterQuery,
  useSaveGraphicObjectMutation,
} from "@/services/hooks/use-graphic";
import { useGraphicTemplateListQuery } from "@/services/hooks/use-graphic-template";
import { GraphicItemType, GraphicPopupType, type GraphicObject } from "@/types";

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

  const [border, setBorder] = useState(false);
  const [borderColor, setBorderColor] = useState(COLOR_OPTIONS[3].value);
  const [borderType, setBorderType] = useState("1");

  const [analogValue, setAnalogValue] = useState(false);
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
  const [position, setPosition] = useState("4");
  const [textSize, setTextSize] = useState("12");

  const selectedPoint = React.useMemo(() => {
    if (!selectedPointId || !dataGraphicPointList) return undefined;

    return dataGraphicPointList.find((item) => String(item.pointId) === selectedPointId);
  }, [selectedPointId, dataGraphicPointList]);
  React.useEffect(() => {
    if (!open) return;
    if (type === GraphicPopupType.EDIT) return;

    if (!selectedPointId && dataPointList.length > 0) {
      setSelectedPointId(dataPointList[0].value);
    }
  }, [open, type, dataPointList, selectedPointId]);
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
  const applyDefaultValueTypeByPointType = (pointType: number) => {
    setAnalogValue(false);
    setCumulativeValue(false);
    setLastTimeCumulativeDifferentialValue(false);
    setOneHourDifferentialCumulativeValue(false);
    setOneDayDifferentialCumulativeValue(false);
    setDemandForecastValue(false);
    setDemandTargetValue(false);

    if (pointType === 2) {
      setAnalogValue(true);
      return;
    }

    if (pointType === 3) {
      setCumulativeValue(true);
      return;
    }

    if (pointType === 4) {
      setCumulativeValue(true);
    }
  };
  const applyValueTypeToCheckboxes = (valueType: number, pointType: number) => {
    setAnalogValue(false);
    setCumulativeValue(false);
    setLastTimeCumulativeDifferentialValue(false);
    setOneHourDifferentialCumulativeValue(false);
    setOneDayDifferentialCumulativeValue(false);
    setDemandForecastValue(false);
    setDemandTargetValue(false);

    if (pointType === 2) {
      setAnalogValue(valueType === 1);

      return;
    }

    if (pointType === 3) {
      setCumulativeValue((valueType & 8) === 8);
      setLastTimeCumulativeDifferentialValue((valueType & 4) === 4);
      setOneHourDifferentialCumulativeValue((valueType & 2) === 2);
      setOneDayDifferentialCumulativeValue((valueType & 1) === 1);
      return;
    }

    if (pointType === 4) {
      setCumulativeValue((valueType & 32) === 32);
      setLastTimeCumulativeDifferentialValue((valueType & 16) === 16);
      setOneHourDifferentialCumulativeValue((valueType & 8) === 8);
      setOneDayDifferentialCumulativeValue((valueType & 4) === 4);
      setDemandForecastValue((valueType & 2) === 2);
      setDemandTargetValue((valueType & 1) === 1);
    }
  };
  React.useEffect(() => {
    if (!open || (!obj && type !== GraphicPopupType.EDIT)) return;

    setTextSize(obj?.fontSize?.toString() ?? "16");

    setTextColor(obj?.fontColor ?? COLOR_OPTIONS[3].value);
    setBorder(obj?.borderEnable === "1");
    setBorderColor(obj?.borderColor ?? COLOR_OPTIONS[3].value);
    setBorderType(obj?.borderType?.toString() ?? "1");
    setLinkSetting(obj?.linkId ? String(obj?.linkId) : null);
    setSelectedPointId(obj?.pointId1 ? String(obj?.pointId1) : "");
    setSelectedTemplate(obj?.template?.templateId ? String(obj?.template?.templateId) : "");
    setPosition(obj?.valuePosition?.toString() ?? "4");
  }, [open, obj, type]);
  const hasAnyValueChecked = React.useMemo(() => {
    return (
      analogValue ||
      cumulativeValue ||
      lastTimeCumulativeDifferentialValue ||
      oneHourDifferentialCumulativeValue ||
      oneDayDifferentialCumulativeValue ||
      demandForecastValue ||
      demandTargetValue
    );
  }, [
    analogValue,
    cumulativeValue,
    lastTimeCumulativeDifferentialValue,
    oneHourDifferentialCumulativeValue,
    oneDayDifferentialCumulativeValue,
    demandForecastValue,
    demandTargetValue,
  ]);

  const handleSubmit = async () => {
    const isTemplateSelected = !!selectedTemplate;

    if (!isTemplateSelected && !hasAnyValueChecked) {
      notification.error(t("validation.templateOrValueRequired"));
      return;
    } else {
      await saveGraphicObject({
        graphicId,
        graphicItemId: GraphicItemType.POINT_MONITOR,
        graphicObjectId: obj?.graphicObjectId,

        pointId1: Number(selectedPointId),
        templateId: selectedTemplate ? Number(selectedTemplate) : undefined,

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
    }
  };
  React.useEffect(() => {
    if (!open || type !== GraphicPopupType.EDIT || !obj) return;
    if (!selectedPoint) return;

    const pointType = getPointType(selectedPoint);
    applyValueTypeToCheckboxes(obj.valueType ?? 0, pointType);
  }, [open, type, obj, selectedPoint]);
  React.useEffect(() => {
    if (!open) return;
    if (type === GraphicPopupType.EDIT) return;
    if (!selectedPoint) return;

    const pointType = getPointType(selectedPoint);
    applyDefaultValueTypeByPointType(pointType);
  }, [open, type, selectedPoint]);
  return (
    <AGenericModal
      open={open}
      onClose={onClose}
      title={t("points.title")}
      footer={
        <>
          <AButton variant="outline" onClick={onClose} className="w-39">
            {t("background.button.cancel")}
          </AButton>
          <AButton onClick={handleSubmit} className="w-39">
            {t("background.button.save")}
          </AButton>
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
          placeholder={t("points.label.template")}
          options={dataGraphicTemplateList}
          value={selectedTemplate}
          clearable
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
            <span className="text-sm self-center">px</span>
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
        <BorderSettingSection
          border={border}
          setBorder={setBorder}
          borderColor={borderColor}
          setBorderColor={setBorderColor}
          borderType={borderType}
          setBorderType={setBorderType}
          typeLabel={t("points.label.borderType")}
          colorLabel={t("points.label.borderColor")}
        />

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
          placeholder={t("points.label.linkSetting")}
          options={linkMaster}
          value={linkSetting}
          onChange={setLinkSetting}
          clearable
        />
      </div>
    </AGenericModal>
  );
}
