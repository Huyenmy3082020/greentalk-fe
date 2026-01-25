import React from "react";
import { useTranslation } from "react-i18next";
import { useLocation, useNavigate, type Location } from "react-router";

import { ABadge } from "@/components/atoms/a-badge";
import { AButton } from "@/components/atoms/a-button";
import { Content1, Subtitle1 } from "@/components/atoms/a-typography";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ROUTES } from "@/lib/configs";
import { PointInfoStatus, type PointInfo } from "@/types";

export default function PointInfoEditCompletePage() {
  const { t } = useTranslation("point-info");
  const navigate = useNavigate();
  const { t: tEdit } = useTranslation("point-info-edit");
  const location: Location<{ pointInfo: PointInfo }> = useLocation();
  const { pointInfo: pointData } = location.state;

  React.useEffect(() => {
    if (!pointData) {
      navigate(ROUTES.NOT_FOUND);
    }
  }, [pointData, navigate]);
  return (
    <div className="flex w-full flex-col">
      <Card className="flex flex-col gap-2 rounded-2xl border-0 bg-white p-4">
        {/* Basic Information */}
        <div className="flex items-center gap-2">
          <Subtitle1 className="w-[180px]">{t("pointId")}</Subtitle1>
          <Content1 className="text-secondary-foreground">{pointData?.pointId}</Content1>
        </div>
        <Separator className="bg-gray-200" />
        <div className="flex items-start gap-2">
          <Subtitle1 className="w-[180px]">{t("pointName")}</Subtitle1>
          <Content1 className="text-secondary-foreground">{pointData?.pointName}</Content1>
        </div>
        <Separator className="bg-gray-200" />
        <div className="flex items-start gap-2">
          <Subtitle1 className="w-[180px]">{t("pointStatus")}</Subtitle1>
          <Content1 className="text-secondary-foreground">
            {pointData?.pointStatus === 0
              ? tEdit("fields.pointStatusNormal")
              : tEdit("fields.pointStatusDetached")}
          </Content1>
        </div>
        <Separator className="bg-gray-200" />

        {pointData?.pointStatusType === PointInfoStatus.DEVICE && (
          <>
            <div className="flex items-start gap-2">
              <Subtitle1 className="w-[180px]">{t("deviceName")}</Subtitle1>
              <Content1 className="text-secondary-foreground">{pointData?.deviceName}</Content1>
            </div>
            <Separator className="bg-gray-200" />
            <div className="flex items-start gap-2">
              <Subtitle1 className="w-[180px]">{t("deviceMaker")}</Subtitle1>
              <Content1 className="text-secondary-foreground">
                {pointData?.deviceMakerName}
              </Content1>
            </div>
            <Separator className="bg-gray-200" />
            <div className="flex items-start gap-2">
              <Subtitle1 className="w-[180px]">{t("deviceEquipment")}</Subtitle1>
              <Content1 className="text-secondary-foreground">
                {pointData?.deviceProductName}
              </Content1>
            </div>
            <Separator className="bg-gray-200" />
            <div className="flex items-start gap-2">
              <Subtitle1 className="w-[180px]">{t("deviceData")}</Subtitle1>
              <Content1 className="text-secondary-foreground">{pointData?.deviceDataName}</Content1>
            </div>
            <Separator className="bg-gray-200" />
            <div className="flex items-start gap-2">
              <Subtitle1 className="w-[180px]">{t("type")}</Subtitle1>
              <ABadge
                id="unitName"
                variant="outline"
                className="border-primary bg-green-100 rounded-[4px] text-primary px-2 py-1"
              >
                {pointData?.pointsType}
              </ABadge>
            </div>
            <Separator className="bg-gray-200" />
            <div className="flex items-start gap-2">
              <Subtitle1 className="w-[180px]">{t("unit")}</Subtitle1>
              <ABadge
                id="unitName"
                variant="outline"
                className="border-primary bg-green-100 rounded-[4px] text-primary px-2 py-1"
              >
                {pointData?.unitName}
              </ABadge>
            </div>
            <Separator className="bg-gray-200" />
            <div className="flex items-start gap-2">
              <Subtitle1 className="w-[180px]">{t("displaySettings")}</Subtitle1>
              <Content1 className="text-secondary-foreground">
                {t("pointSignificantDigits", {
                  integer: pointData?.deviceIntegerNumber,
                  decimal: pointData?.deviceDecimalNumber,
                })}
              </Content1>
            </div>
          </>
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
