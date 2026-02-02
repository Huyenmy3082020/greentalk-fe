import React from "react";
import { useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

import { OPointInfoBasic } from "./o-point-info-basic";
import { OPointInfoCommon } from "./o-point-info-common";
import { OPointInfoDevice } from "./o-point-info-device";
import {
  getDefaultPoinInfo,
  getDisplayAreas,
  transformPointInfoDetail,
} from "./o-point-info-edit.helper";
import { pointInfoEditSchema } from "./o-point-info-edit.schema";
import { OPointInfoType } from "./o-point-info-type";
import { SoftPointForm } from "./o-soft-point-form";

import { AButton } from "@/components/atoms/a-button";
import { Card, CardContent } from "@/components/ui/card";
import { useI18nForm } from "@/hooks";
import { ROUTES } from "@/lib/configs";
import { PointInfoStatus, type PointInfo } from "@/types";

interface Props {
  pointInfo?: PointInfo;
  onSubmit: (data: PointInfo) => void;
  isLoading?: boolean;
}
export const OPointInfoEditForm = ({ pointInfo, onSubmit, isLoading }: Props) => {
  const isEditing = !!pointInfo?.pointId;
  const navigate = useNavigate();
  const { t } = useTranslation("point-info-edit");

  const form = useI18nForm<PointInfo>({
    schema: pointInfoEditSchema(t),
    defaultValues:
      transformPointInfoDetail(pointInfo) ||
      (getDefaultPoinInfo(PointInfoStatus.DEVICE) as PointInfo),
    mode: "onChange",
  });

  const [pointStatusType, pointsTypeBits] = useWatch({
    control: form.control,
    name: ["pointStatusType", "pointsTypeBits"],
  });

  const displayAreas = React.useMemo(() => {
    return getDisplayAreas(pointsTypeBits, pointStatusType);
  }, [pointsTypeBits, pointStatusType]);

  return (
    <div className="space-y-6">
      <form id="point-info-edit-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <OPointInfoBasic form={form} isEditing={isEditing} />
        <Card className="py-4 border-none">
          <CardContent className="px-4">
            {displayAreas.devicePointArea && <OPointInfoDevice form={form} isEditing={isEditing} />}
            {displayAreas.pointTypeArea && <OPointInfoType form={form} />}
            {displayAreas.commonArea && <OPointInfoCommon form={form} isEditing={isEditing} />}
            {displayAreas.softPointArea && <SoftPointForm form={form} isEditing={isEditing} />}
          </CardContent>
        </Card>
      </form>
      <div className="flex justify-between sm:justify-end gap-4">
        <AButton
          type="button"
          variant="outline"
          className="min-w-[154px]"
          size="lg"
          disabled={isLoading}
          onClick={() => navigate(ROUTES.DASHBOARD.UTILITY.POINT_INFO)}
        >
          {t("buttons.backToList")}
        </AButton>
        <AButton
          type="submit"
          form="point-info-edit-form"
          className="min-w-[154px]"
          size="lg"
          loading={isLoading}
          onClick={form.handleSubmit(onSubmit)}
        >
          {isEditing
            ? t("button.update", { ns: "common" })
            : t("button.register", { ns: "common" })}
        </AButton>
      </div>
    </div>
  );
};
