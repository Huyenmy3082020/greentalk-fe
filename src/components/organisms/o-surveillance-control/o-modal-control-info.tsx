// o-modal-control-info.tsx
import React from "react";
import { useTranslation } from "react-i18next";

import type { SurveillanceModalData } from "@/types";

import { Subtitle1 } from "@/components/atoms/a-typography";

interface OModalControlInfoProps {
  modalData: SurveillanceModalData;
}

export const OModalControlInfo = ({ modalData }: OModalControlInfoProps) => {
  void modalData;
  const { t } = useTranslation("surveillance-control");

  const rows = [
    { label: t("modal.pointName"), value: modalData.modal_pointName },
    {
      label: t("modal.surveillanceType"),
      value: modalData.modal_surveillanceTypeName,
      highlight: false,
    },
    { label: t("modal.periodBase"), value: modalData.modal_periodBaseLongName },
    { label: t("modal.periodTime"), value: modalData.modal_periodTime },
    { label: t("modal.alertType"), value: modalData.modal_alertType },
    { label: modalData.modal_alertTitle, value: modalData.modal_alertValue },
  ];
  return (
    <div className="w-full p-4  rounded-2xl space-y-3 bg-slate-50  ">
      {rows.map((row, idx) => (
        <React.Fragment key={idx}>
          {idx !== 0 && <div className=" border-t" />}
          <div className="flex  last:border-0">
            <Subtitle1 className="min-w-45">{row.label}</Subtitle1>

            <Subtitle1 className={`flex-1 text-secondary-foreground  `}>{row.value}</Subtitle1>
          </div>
        </React.Fragment>
      ))}
    </div>
  );
};
