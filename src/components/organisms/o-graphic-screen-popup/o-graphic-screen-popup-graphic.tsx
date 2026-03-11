"use client";

import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { AGenericModal } from "./o-graphic-screen-popup-render";

import type { AMultiSelectOption } from "@/components/atoms/a-multi-select";

import { AButton } from "@/components/atoms/a-button";
import { AInput } from "@/components/atoms/a-input";
import { ASelect } from "@/components/atoms/a-select";
import { useGraphicListGraphQuery } from "@/services/hooks/use-graphic";

interface Props {
  open: boolean;
  onClose: () => void;
  graphicId: number;
}

export function GraphModal({ open, onClose }: Props) {
  const { t } = useTranslation("graphic");

  const { data } = useGraphicListGraphQuery(open);

  /* graph type */
  const graphList: AMultiSelectOption[] = useMemo(() => {
    return (
      data?.map((item) => ({
        value: item?.graphId?.toString(),
        label: item?.graphName,
      })) ?? []
    );
  }, [data]);
  // const { data: dataLinkMaster } = useGraphicLinkMasterQuery({ graphicId }, open);

  // const linkMaster: AMultiSelectOption[] = useMemo(() => {
  //   return (
  //     dataLinkMaster?.map((item) => {
  //       if (item.menuItemId === null) {
  //         return {
  //           value: item.graphicId.toString(),
  //           label: item.graphicName,
  //         };
  //       }

  //       return {
  //         value: item.menuItemId.toString(),
  //         label: item.menuItemName,
  //       };
  //     }) ?? []
  //   );
  // }, [dataLinkMaster]);

  const [graphType, setGraphType] = useState<string | undefined>();

  /* width height */
  const [width, setWidth] = useState("500");
  const [height, setHeight] = useState("500");

  /* link */
  const [link, setLink] = useState<string>();

  /* point + time state */
  const [points, setPoints] = useState([
    { point: "", time: "now" },
    { point: "", time: "1m" },
    { point: "", time: "3m" },
    { point: "", time: "6m" },
    { point: "", time: "1y" },
  ]);

  const isTimeGraph = graphType === "1";

  const timeOptions = [
    { label: t("graphic.timeOptions.now"), value: "now" },
    { label: t("graphic.timeOptions.day1"), value: "1d" },
    { label: t("graphic.timeOptions.week1"), value: "1w" },
    { label: t("graphic.timeOptions.month1"), value: "1m" },
    { label: t("graphic.timeOptions.month3"), value: "3m" },
    { label: t("graphic.timeOptions.halfYear"), value: "6m" },
    { label: t("graphic.timeOptions.year1"), value: "1y" },
    { label: t("graphic.timeOptions.year2"), value: "2y" },
    { label: t("graphic.timeOptions.year3"), value: "3y" },
    { label: t("graphic.timeOptions.year4"), value: "4y" },
    { label: t("graphic.timeOptions.year5"), value: "5y" },
  ];

  const handlePointChange = (index: number, value: string) => {
    setPoints((prev) => {
      const next = [...prev];
      next[index].point = value;
      return next;
    });
  };

  const handleTimeChange = (index: number, value: string) => {
    setPoints((prev) => {
      const next = [...prev];
      next[index].time = value;
      return next;
    });
  };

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

          <AButton>{t("graphic.button.save")}</AButton>
        </>
      }
    >
      <div className="flex flex-col gap-6 w-full">
        {/* graph type */}
        <ASelect
          label={t("graphic.label.graphType")}
          value={graphType}
          onChange={(v) => setGraphType(v)}
          options={graphList}
        />

        {/* width height */}
        <div className="grid grid-cols-2 gap-6">
          <div className="flex items-end gap-2">
            <AInput
              label={t("graphic.label.graphWidth")}
              value={width}
              onChange={(e) => setWidth(e.target.value)}
            />
            <span className="text-sm pb-1">px</span>
          </div>

          <div className="flex items-end gap-2">
            <AInput
              label={t("graphic.label.graphHeight")}
              value={height}
              onChange={(e) => setHeight(e.target.value)}
            />
            <span className="text-sm pb-1">px</span>
          </div>
        </div>

        <div className="bg-[#F8FAFC] rounded-lg p-4">
          <div className="grid grid-cols-[120px_1px_1fr] gap-6">
            <div className="text-sm text-gray-600 pt-2">{t("graphic.label.point")}</div>

            <div className="w-px bg-gray-300" />

            <div className="flex flex-col gap-4">
              {points.map((item, index) => (
                <div
                  key={index}
                  className={`grid ${isTimeGraph ? "grid-cols-2" : "grid-cols-1"} gap-4`}
                >
                  <ASelect
                    label={t(`graphic.label.point${index + 1}`)}
                    value={item.point}
                    onChange={(v) => handlePointChange(index, v)}
                    options={[
                      {
                        label: t(`graphic.label.point${index + 1}`),
                        value: `p${index + 1}`,
                      },
                    ]}
                  />

                  {isTimeGraph && (
                    <ASelect
                      label={t("graphic.label.time")}
                      value={item.time}
                      onChange={(v) => handleTimeChange(index, v)}
                      options={timeOptions}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* link */}
        <ASelect
          label={t("graphic.label.link")}
          value={link}
          onChange={(v) => setLink(v)}
          // options={linkMaster}
        />
      </div>
    </AGenericModal>
  );
}
