import React from "react";
import { useTranslation } from "react-i18next";

import type { SurveillanceDetail } from "@/types";

import { Content1, H6, Subtitle2 } from "@/components/atoms/a-typography";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { EMPTY_DATA } from "@/lib/constants";

interface Props {
  detail?: SurveillanceDetail;
}
export const OSurveillanceInfoBasic = ({ detail }: Props) => {
  const { t } = useTranslation("surveillance-info");

  const getDetailValue = React.useCallback(
    <K extends keyof SurveillanceDetail>(key: K): SurveillanceDetail[K] | string =>
      detail ? detail[key] : EMPTY_DATA,
    [detail],
  );

  return (
    <div className="col-span-1 @5xl:col-span-4 flex flex-col gap-2 min-w-full @4xl:min-w-[418px]">
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <H6>{t("detail.title")}</H6>
      </div>

      <Card className="flex-1 grid grid-cols-1 gap-3 border-none p-4">
        <div className="space-y-1 flex gap-2">
          <Subtitle2 className="font-medium min-w-[120px]">
            {t("detail.pointInfo.pointId")}
          </Subtitle2>
          <Content1 className="font-medium text-secondary-foreground">
            {getDetailValue("pointId")}
          </Content1>
        </div>
        <Separator />

        <div className="space-y-1 flex gap-2">
          <Subtitle2 className="font-medium min-w-[120px]">
            {t("detail.pointInfo.pointName")}
          </Subtitle2>
          <Content1 className="font-medium text-secondary-foreground">
            {getDetailValue("pointName")}
          </Content1>
        </div>
        <Separator />

        <div className="space-y-1 flex gap-2">
          <Subtitle2 className="font-medium min-w-[120px]">
            {t("detail.pointInfo.deviceName")}
          </Subtitle2>
          <Content1 className="font-medium text-secondary-foreground">
            {getDetailValue("deviceName")}
          </Content1>
        </div>
        <Separator />

        <div className="space-y-1 flex gap-2">
          <Subtitle2 className="font-medium min-w-[120px]">
            {t("detail.pointInfo.measureType")}
          </Subtitle2>
          <Content1 className="font-medium text-secondary-foreground">
            {getDetailValue("measureType")}
          </Content1>
        </div>
      </Card>
    </div>
  );
};
