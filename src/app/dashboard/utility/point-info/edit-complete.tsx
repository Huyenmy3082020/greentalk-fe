import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { ABadge } from "@/components/atoms/a-badge";
import { AButton } from "@/components/atoms/a-button";
import { Content1, Subtitle1 } from "@/components/atoms/a-typography";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ROUTES } from "@/lib/configs";

export default function PointInfoEditCompletePage() {
  const { t } = useTranslation("point-info");

  // Mock data - replace with actual data from API or route params
  const pointData = {
    pointId: "2",
    pointName: "電流1",
    pointStatus: "正常状態",
    deviceName: "テスト電力計",
    deviceMaker: "セイコーインスツル株式会社",
    deviceEquipment: "(920MHz)SII 電力計ノード (SW-4260-1100)",
    deviceData: "I1電流",
    pointType: "Ai",
    unit: "Ai",
    displaySettings: "整数5桁 小数2桁",
  };

  return (
    <div className="flex w-full flex-col">
      <Card className="flex flex-col gap-2 rounded-2xl border-0 bg-white p-4">
        <div className="flex items-center gap-2">
          <Subtitle1 className="w-[180px]">{t("pointId")}</Subtitle1>
          <Content1 className="text-secondary-foreground">{pointData.pointId}</Content1>
        </div>
        <Separator className="bg-gray-200" />
        <div className="flex items-start gap-2">
          <Subtitle1 className="w-[180px]">{t("pointName")}</Subtitle1>
          <Content1 className="text-secondary-foreground">{pointData.pointName}</Content1>
        </div>
        <Separator className="bg-gray-200" />
        <div className="flex items-start gap-2">
          <Subtitle1 className="w-[180px]">{t("pointStatus")}</Subtitle1>
          <Content1 className="text-secondary-foreground">{pointData.pointStatus}</Content1>
        </div>
        <Separator className="bg-gray-200" />
        <div className="flex items-start gap-2">
          <Subtitle1 className="w-[180px]">{t("deviceName")}</Subtitle1>
          <Content1 className="text-secondary-foreground">{pointData.deviceName}</Content1>
        </div>
        <Separator className="bg-gray-200" />
        <div className="flex items-start gap-2">
          <Subtitle1 className="w-[180px]">{t("deviceMaker")}</Subtitle1>
          <Content1 className="text-secondary-foreground">{pointData.deviceMaker}</Content1>
        </div>
        <Separator className="bg-gray-200" />
        <div className="flex items-start gap-2">
          <Subtitle1 className="w-[180px]">{t("deviceEquipment")}</Subtitle1>
          <Content1 className="text-secondary-foreground">{pointData.deviceEquipment}</Content1>
        </div>
        <Separator className="bg-gray-200" />
        <div className="flex items-start gap-2">
          <Subtitle1 className="w-[180px]">{t("deviceData")}</Subtitle1>
          <Content1 className="text-secondary-foreground">{pointData.deviceData}</Content1>
        </div>
        <Separator className="bg-gray-200" />
        <div className="flex items-start gap-2">
          <Subtitle1 className="w-[180px]">{t("type")}</Subtitle1>
          <ABadge variant="outline" className="border-green-500 bg-white text-green-600" size="md">
            {pointData.pointType}
          </ABadge>
        </div>
        <Separator className="bg-gray-200" />
        <div className="flex items-start gap-2">
          <Subtitle1 className="w-[180px]">{t("unit")}</Subtitle1>
          <ABadge variant="outline" className="border-green-500 bg-white text-green-600" size="md">
            {pointData.unit}
          </ABadge>
        </div>
        <Separator className="bg-gray-200" />
        <div className="flex items-start gap-2">
          <Subtitle1 className="w-[180px]">{t("displaySettings")}</Subtitle1>
          <Content1 className="text-secondary-foreground">{pointData.displaySettings}</Content1>
        </div>
      </Card>

      {/* Back Button */}
      <div className="flex gap-4 mt-6">
        <AButton
          variant="outline"
          className="ml-auto h-10 w-fit min-w-[154px] border-gray-600 bg-slate-50 px-[52px] py-2.5 text-sm font-medium leading-5 tracking-[1.25px] text-gray-600 hover:bg-slate-100"
        >
          <Link to={ROUTES.DASHBOARD.UTILITY.POINT_INFO}>{t("backToList")}</Link>
        </AButton>
      </div>
    </div>
  );
}
