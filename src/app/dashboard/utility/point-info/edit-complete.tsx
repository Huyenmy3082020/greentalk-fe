import React from "react";
import { useTranslation } from "react-i18next";
import { useLocation, useNavigate, type Location } from "react-router";

import { AButton } from "@/components/atoms/a-button";
import { Content1, Subtitle1 } from "@/components/atoms/a-typography";
import {
  OPointEditCompleteDevice,
  OPointEditCompleteSoft,
} from "@/components/organisms/o-point-edit-complete";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ROUTES } from "@/lib/configs";
import { PointInfoStatus, type PointInfo } from "@/types";

export default function PointInfoEditCompletePage() {
  const { t } = useTranslation("point-info-edit");
  const navigate = useNavigate();
  const location: Location<{ pointInfo?: PointInfo | null }> = useLocation();
  const pointData = location?.state?.pointInfo;

  React.useEffect(() => {
    if (!pointData) {
      navigate(ROUTES.SYSTEM_ERROR);
    }
  }, [pointData, navigate]);
  return (
    <div className="flex w-full flex-col">
      <Card className="flex flex-col gap-2 rounded-2xl border-0 bg-white p-4">
        {/* Basic Information */}
        <div className="flex items-center gap-2">
          <Subtitle1 className="w-[180px]">{t("fields.pointId")}</Subtitle1>
          <Content1 className="text-secondary-foreground">{pointData?.pointId}</Content1>
        </div>
        <Separator className="bg-gray-200" />
        <div className="flex items-start gap-2">
          <Subtitle1 className="w-[180px]">{t("fields.pointName")}</Subtitle1>
          <Content1 className="text-secondary-foreground">{pointData?.pointName}</Content1>
        </div>
        <Separator className="bg-gray-200" />
        <div className="flex items-start gap-2">
          <Subtitle1 className="w-[180px]">{t("fields.pointStatus")}</Subtitle1>
          <Content1 className="text-secondary-foreground">
            {pointData?.pointStatus === 0
              ? t("fields.pointStatusNormal")
              : t("fields.pointStatusDetached")}
          </Content1>
        </div>
        <Separator className="bg-gray-200" />

        {pointData?.pointStatusType === PointInfoStatus.DEVICE && (
          <OPointEditCompleteDevice data={pointData} />
        )}
        {pointData?.pointStatusType === PointInfoStatus.SOFT && (
          <OPointEditCompleteSoft data={pointData} />
        )}
      </Card>
      {/* Back Button */}
      <div className="flex gap-4 mt-6">
        <AButton
          variant="outline"
          className="ml-auto h-10 w-fit min-w-[154px] border-gray-600 bg-slate-50 px-[52px] py-2.5 text-sm font-medium leading-5 tracking-[1.25px] text-gray-600 hover:bg-slate-100"
          onClick={() => navigate(ROUTES.DASHBOARD.UTILITY.POINT_INFO)}
        >
          {t("button.backToList", { ns: "common" })}
        </AButton>
      </div>
    </div>
  );
}
