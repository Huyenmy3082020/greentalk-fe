import React from "react";
import { useWatch, type UseFormReturn } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { getPointTypeLabel } from "../o-point-info-edit.helper";

import type { PointInfo } from "@/types";

import { ABadge } from "@/components/atoms/a-badge";
import { Body1 } from "@/components/atoms/a-typography";

interface OPointInfoTypeProps {
  form: UseFormReturn<PointInfo>;
}
export const OPointInfoType = ({ form }: OPointInfoTypeProps) => {
  const { t } = useTranslation("point-info-edit");

  const [pointsTypeBits, pointTypeName] = useWatch({
    control: form.control,
    name: ["pointsTypeBits", "pointTypeName"],
  });
  const pointTypeLabel = React.useMemo(() => {
    return getPointTypeLabel(pointsTypeBits, pointTypeName);
  }, [pointsTypeBits, pointTypeName]);

  return (
    <div className="flex gap-2 mb-3 h-8">
      <Body1 className="w-[120px] self-center">{t("fields.pointTypeLabel")}:</Body1>
      {pointTypeLabel && (
        <ABadge
          id="pointTypeLabel"
          variant="outline"
          className="border-primary bg-green-100 rounded-[4px] text-primary px-2 py-1"
        >
          {pointTypeLabel}
        </ABadge>
      )}
    </div>
  );
};
