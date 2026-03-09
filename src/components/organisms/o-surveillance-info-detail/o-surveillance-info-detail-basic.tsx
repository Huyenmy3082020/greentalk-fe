import { useTranslation } from "react-i18next";

import { toDisplayValue } from "./o-surveillance-info-detail.helper";

import { Content1, H6, Subtitle2 } from "@/components/atoms/a-typography";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export const OSurveillanceInfoBasic = () => {
  const { t } = useTranslation("surveillance-info");

  return (
    <div className="col-span-1 @5xl:col-span-4 flex flex-col gap-2 min-w-full @4xl:min-w-[418px]">
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <H6>{t("detail.title")}</H6>
      </div>

      <Card className="flex-1 grid grid-cols-1 gap-3 border-none p-4">
        <div className="space-y-1 flex">
          <Subtitle2 className="font-medium min-w-[120px]">
            {t("detail.pointInfo.pointId")}
          </Subtitle2>
          <Content1 className="font-medium text-secondary-foreground">
            {toDisplayValue("")}
          </Content1>
        </div>
        <Separator />

        <div className="space-y-1 flex">
          <Subtitle2 className="font-medium min-w-[120px]">
            {t("detail.pointInfo.pointName")}
          </Subtitle2>
          <Content1 className="font-medium text-secondary-foreground">
            {toDisplayValue("")}
          </Content1>
        </div>
        <Separator />

        <div className="space-y-1 flex">
          <Subtitle2 className="font-medium min-w-[120px]">
            {t("detail.pointInfo.deviceName")}
          </Subtitle2>
          <Content1 className="font-medium text-secondary-foreground">
            {toDisplayValue("")}
          </Content1>
        </div>
        <Separator />

        <div className="space-y-1 flex">
          <Subtitle2 className="font-medium min-w-[120px]">
            {t("detail.pointInfo.measureType")}
          </Subtitle2>
          <Content1 className="font-medium text-secondary-foreground">
            {toDisplayValue("")}
          </Content1>
        </div>
      </Card>
    </div>
  );
};
