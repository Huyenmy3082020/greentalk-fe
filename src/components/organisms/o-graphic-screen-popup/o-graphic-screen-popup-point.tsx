"use client";

import React, { useState } from "react";
import { useTranslation } from "react-i18next";

import { COLOR_OPTIONS, TEXT_SIZE_OPTIONS } from "./o-graphic-screen-popup-color";
import { AExpandableSetting } from "./o-graphic-screen-popup-expandable";
import { AGenericModal } from "./o-graphic-screen-popup-render";

import type { AMultiSelectOption } from "@/components/atoms/a-multi-select";

import { AButton } from "@/components/atoms/a-button";
import { ACheckbox } from "@/components/atoms/a-checkbox";
import { ARadio, ARadioItem } from "@/components/atoms/a-radio";
import { ASelect } from "@/components/atoms/a-select";
import { Content1, Subtitle1 } from "@/components/atoms/a-typography";
import { useGetGraphicPointQuery, useGraphicLinkMasterQuery } from "@/services/hooks/use-graphic";

interface Props {
  open: boolean;
  onClose: () => void;
  graphicId: number;
}

export function PointModal({ open, onClose, graphicId }: Props) {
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
  const [position, setPosition] = useState("top");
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

  const handleSubmit = () => {
    // TODO: sau này convert checkbox => valueType theo code cũ
    onClose();
  };
  const { data: dataGraphicPointList } = useGetGraphicPointQuery(true);

  const dataPointList = React.useMemo(() => {
    if (!dataGraphicPointList || dataGraphicPointList?.length === 0) return [];
    return dataGraphicPointList?.map((item) => ({
      value: String(item.pointId),
      label: item.pointName,
    }));
  }, [dataGraphicPointList]);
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
        <ASelect label={t("points.label.point")} options={dataPointList} />

        {/* template */}
        <ASelect
          label={t("points.label.template")}
          options={[
            { label: "ドキュメント", value: "doc" },
            { label: "テンプレート2", value: "temp2" },
          ]}
        />

        {/* text options */}
        <div className="grid grid-cols-2 gap-6">
          <div className="flex items-end gap-2">
            <ASelect label={t("points.label.textSize")} options={TEXT_SIZE_OPTIONS} />
            <span className="pb-1 text-sm">px</span>
          </div>

          <ASelect label={t("points.label.textColor")} options={COLOR_OPTIONS} />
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
            <ACheckbox
              checked={analogValue}
              onCheckedChange={() => setAnalogValue(!analogValue)}
              label={t("points.label.analogValue")}
              className="size-5"
            />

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
            <ARadioItem value="top" className="p-2" />
            <Content1>{t("points.label.positions.top")}</Content1>

            <ARadioItem value="bottom" />
            <Content1>{t("points.label.positions.bottom")}</Content1>

            <ARadioItem value="left" />
            <Content1>{t("points.label.positions.left")}</Content1>

            <ARadioItem value="right" />
            <Content1>{t("points.label.positions.right")}</Content1>
          </ARadio>
        </div>

        {/* link */}
        <ASelect label={t("points.label.linkSetting")} options={linkMaster} />
      </div>
    </AGenericModal>
  );
}
