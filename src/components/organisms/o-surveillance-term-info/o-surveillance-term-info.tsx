import { useTranslation } from "react-i18next";

import { OSurveillanceTermBasicPopup } from "./o-surveillance-term-basic-popup";
import { OSurveillanceTermCalendar } from "./o-surveillance-term-calendar";
import { OSurveillanceTermLegend } from "./o-surveillance-term-legend";
import { OSurveillanceTermPeriodDatePopup } from "./o-surveillance-term-period-date-popup";
import { useSurveillanceTermContext } from "./o-surveillance-term-provider";
import { OSurveillanceTermSettings } from "./o-surveillance-term-settings";

import { AAlertDialog } from "@/components/atoms/a-alert-dialog";
import { APageLoading } from "@/components/atoms/a-loading";
import { H6 } from "@/components/atoms/a-typography";

export const OSurveillanceTermInfo = () => {
  const { t } = useTranslation("surveillance-term");
  const {
    termDetail,
    isDetailLoading,
    blockerBack,
    openBasicPopup,
    openPeriodDatePopup,
    clearBasicInfo,
  } = useSurveillanceTermContext();
  if (isDetailLoading) return <APageLoading />;
  return (
    <div className="space-y-4">
      <div className="text-right">
        {termDetail?.pointName && (
          <H6 className="text-foreground">{`【 ${termDetail?.pointName} 】`}</H6>
        )}
      </div>
      <div className="grid grid-cols-1 gap-4 2xl:grid-cols-12 2xl:space-y-6">
        <div className="2xl:col-span-8 space-y-4">
          <OSurveillanceTermCalendar />
          <OSurveillanceTermLegend />
        </div>
        <div className="2xl:col-span-4">
          <OSurveillanceTermSettings />
        </div>
      </div>
      {openBasicPopup && <OSurveillanceTermBasicPopup />}
      {openPeriodDatePopup && <OSurveillanceTermPeriodDatePopup />}
      <AAlertDialog
        open={blockerBack.state === "blocked"}
        title={t("message.notRegistered")}
        cancelText={t("button.cancel", { ns: "common" })}
        actionText={t("button.confirm", { ns: "common" })}
        onAction={() => {
          clearBasicInfo();
          blockerBack?.proceed?.();
        }}
        onCancel={() => blockerBack?.reset?.()}
      />
    </div>
  );
};
