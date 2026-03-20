import { useTranslation } from "react-i18next";
import { Navigate, useLocation, useNavigate } from "react-router";

import type { DeviceResultState } from "@/types";

import { AButton } from "@/components/atoms/a-button";
import { Content1, Subtitle1 } from "@/components/atoms/a-typography";
import { Separator } from "@/components/ui/separator";
import { ROUTES } from "@/lib/configs";

export const ODeviceResult = () => {
  const { t } = useTranslation("device");
  const navigate = useNavigate();
  const location = useLocation();

  const state = location.state as DeviceResultState | null;

  if (!state) {
    return <Navigate to={ROUTES.DASHBOARD.UTILITY.DEVICE_LIST} replace />;
  }

  const handleBackToList = () => {
    navigate(ROUTES.DASHBOARD.UTILITY.DEVICE_LIST);
  };

  return (
    <div className="flex flex-col gap-8 w-full">
      <div className="flex flex-col gap-8 items-end w-full">
        <div className="w-full flex justify-center bg-white rounded-2xl p-4">
          <div className="flex flex-col gap-2 w-full">
            <div className="flex items-center gap-2">
              <Subtitle1 className="w-[180px]">{t("deviceId")}</Subtitle1>
              <Content1 className="text-secondary-foreground">
                {state.deviceId && state.deviceId > 0 ? state.deviceId : ""}
              </Content1>
            </div>
            <Separator className="bg-gray-200" />

            <div className="flex items-center gap-2">
              <Subtitle1 className="w-[180px]">{t("deviceName")}</Subtitle1>
              <Content1 className="text-secondary-foreground">{state.deviceName}</Content1>
            </div>
            <Separator className="bg-gray-200" />

            <div className="flex items-center gap-2">
              <Subtitle1 className="w-[180px]">{t("makerName")}</Subtitle1>
              <Content1 className="text-secondary-foreground">{state.makerName}</Content1>
            </div>
            <Separator className="bg-gray-200" />

            <div className="flex items-center gap-2">
              <Subtitle1 className="w-[180px]">{t("form.deviceType")}</Subtitle1>
              <Content1 className="text-secondary-foreground">{state.deviceTypeName}</Content1>
            </div>
            <Separator className="bg-gray-200" />

            <div className="flex items-center gap-2">
              <Subtitle1 className="w-[180px]">{t("deviceProductName")}</Subtitle1>
              <Content1 className="text-secondary-foreground">{state.productName}</Content1>
            </div>
            <Separator className="bg-gray-200" />

            <div className="flex items-center gap-2">
              <Subtitle1 className="w-[180px]">{t("form.ctSetting")}</Subtitle1>
              <Content1 className="text-secondary-foreground">{state.ctSetting}</Content1>
            </div>
            <Separator className="bg-gray-200" />

            <div className="flex items-start gap-2">
              <Subtitle1 className="w-[180px]">{t("deviceSetting")}</Subtitle1>
              <div className="flex flex-col justify-center">
                {state.settingItems.map((item, index) => (
                  <Content1 key={index} className="text-secondary-foreground">
                    {item}
                  </Content1>
                ))}
              </div>
            </div>
            <Separator className="bg-gray-200" />

            <div className="flex items-center gap-2">
              <Subtitle1 className="w-[180px]">{t("form.parentDevice")}</Subtitle1>
              <Content1 className="text-secondary-foreground">{state.parentDeviceName}</Content1>
            </div>
            <Separator className="bg-gray-200" />

            <div className="flex items-center gap-2">
              <Subtitle1 className="w-[180px]">{t("form.serialNumber")}</Subtitle1>
              <Content1 className="text-secondary-foreground">{state.serialNumber}</Content1>
            </div>
            <Separator className="bg-gray-200" />

            <div className="flex items-center gap-2">
              <Subtitle1 className="w-[180px]">{t("form.purchaseDate")}</Subtitle1>
              <Content1 className="text-secondary-foreground">{state.purchaseDate}</Content1>
            </div>
          </div>
        </div>

        <AButton variant="outline" type="button" onClick={handleBackToList}>
          {t("form.backToList")}
        </AButton>
      </div>
    </div>
  );
};
