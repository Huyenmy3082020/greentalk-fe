import { useTranslation } from "react-i18next";

import { OSurveillanceTermBasicPopup } from "./o-surveillance-term-basic-popup";
import { OSurveillanceTermCalendar } from "./o-surveillance-term-calendar";
import { OSurveillanceTermLegend } from "./o-surveillance-term-legend";
import { OSurveillanceTermPeriodDatePopup } from "./o-surveillance-term-period-date-popup";
import { useSurveillanceTermContext } from "./o-surveillance-term-provider";
import { OSurveillanceTermSettings } from "./o-surveillance-term-settings";

import { AAlertDialog } from "@/components/atoms/a-alert-dialog";
import { AButton } from "@/components/atoms/a-button";
import { APageLoading } from "@/components/atoms/a-loading";

export const OSurveillanceTermInfo = () => {
  const { t } = useTranslation("surveillance-term");
  const {
    isDetailLoading,
    blockerBack,
    openBasicPopup,
    openPeriodDatePopup,
    onBack,
    clearBasicInfo,
  } = useSurveillanceTermContext();
  if (isDetailLoading) return <APageLoading />;
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 2xl:grid-cols-12 2xl:space-y-6">
        <div className="2xl:col-span-8 space-y-4">
          <OSurveillanceTermCalendar />
          <OSurveillanceTermLegend />
        </div>
        <div className="2xl:col-span-4">
          <OSurveillanceTermSettings />
        </div>
      </div>
      <div className="flex justify-end">
        <AButton variant="outline" onClick={() => onBack()}>
          {t("button.back", { ns: "common" })}
        </AButton>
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
