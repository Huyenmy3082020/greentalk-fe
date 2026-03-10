"use client";

import { useTranslation } from "react-i18next";

import { AGenericModal } from "./o-graphic-screen-popup-render";

import { AButton } from "@/components/atoms/a-button";
import { AInput } from "@/components/atoms/a-input";
import { ASelect } from "@/components/atoms/a-select";

interface Props {
  open: boolean;
  onClose: () => void;
}

export function GraphModal({ open, onClose }: Props) {
  const { t } = useTranslation("graphic");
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
          defaultValue="daily"
          options={[
            { label: t("graphic.graphTypeOptions.demand30"), value: "demand30" },
            { label: t("graphic.graphTypeOptions.demand60"), value: "demand60" },
            { label: t("graphic.graphTypeOptions.managementHour"), value: "managementHour" },
            { label: t("graphic.graphTypeOptions.managementDay"), value: "managementDay" },
            { label: t("graphic.graphTypeOptions.managementMonth"), value: "managementMonth" },
            { label: t("graphic.graphTypeOptions.pieHour"), value: "pieHour" },
            { label: t("graphic.graphTypeOptions.pieDay"), value: "pieDay" },
            { label: t("graphic.graphTypeOptions.pieMonth"), value: "pieMonth" },
          ]}
        />

        {/* width height */}
        <div className="grid grid-cols-2 gap-6">
          <div className="flex items-end gap-2">
            <AInput label={t("graphic.label.graphWidth")} defaultValue="500" />
            <span className="text-sm pb-1">px</span>
          </div>

          <div className="flex items-end gap-2">
            <AInput label={t("graphic.label.graphHeight")} defaultValue="500" />
            <span className="text-sm pb-1">px</span>
          </div>
        </div>

        {/* points */}
        <div className="bg-[#F8FAFC] rounded-lg p-4">
          <div className="grid grid-cols-[120px_1px_1fr] gap-6">
            {/* left label */}
            <div className="text-sm text-gray-600 pt-2">{t("graphic.label.point")}</div>

            {/* divider */}
            <div className="w-px bg-gray-300" />

            {/* right content */}
            <div className="grid grid-cols-2 gap-4">
              {/* point 1 */}
              <ASelect
                label={t("graphic.label.point1")}
                options={[{ label: t("graphic.label.point1"), value: "p1" }]}
              />

              <ASelect
                label={t("graphic.label.time")}
                defaultValue="now"
                options={[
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
                ]}
              />

              {/* point 2 */}
              <ASelect
                label={t("graphic.label.point2")}
                options={[{ label: t("graphic.label.point2"), value: "p1" }]}
              />
              <ASelect
                label={t("graphic.label.time")}
                defaultValue="1m"
                options={[{ label: t("graphic.timeOptions.month1"), value: "1m" }]}
              />

              {/* point 3 */}
              <ASelect
                label={t("graphic.label.point3")}
                options={[{ label: t("graphic.label.point3"), value: "p1" }]}
              />
              <ASelect
                label={t("graphic.label.time")}
                defaultValue="3m"
                options={[{ label: t("graphic.timeOptions.month3"), value: "3m" }]}
              />

              {/* point 4 */}
              <ASelect
                label={t("graphic.label.point4")}
                options={[{ label: t("graphic.label.point4"), value: "p1" }]}
              />
              <ASelect
                label={t("graphic.label.time")}
                defaultValue="6m"
                options={[{ label: t("graphic.timeOptions.halfYear"), value: "6m" }]}
              />

              {/* point 5 */}
              <ASelect
                label={t("graphic.label.point5")}
                options={[{ label: t("graphic.label.point5"), value: "p1" }]}
              />
              <ASelect
                label={t("graphic.label.time")}
                defaultValue="1y"
                options={[{ label: t("graphic.timeOptions.year1"), value: "1y" }]}
              />
            </div>
          </div>
        </div>

        {/* link */}
        <ASelect
          label={t("graphic.label.link")}
          options={[
            { label: t("graphic.linkOptions.realtime"), value: "realtime" },
            { label: t("graphic.linkOptions.history"), value: "history" },
          ]}
        />
      </div>
    </AGenericModal>
  );
}
