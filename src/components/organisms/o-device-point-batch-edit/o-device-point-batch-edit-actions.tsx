import { useTranslation } from "react-i18next";
import { useBlocker, useNavigate } from "react-router";

import { useDevicePointBatchEditContext } from "./o-device-point-batch-edit-provider";

import { AAlertDialog } from "@/components/atoms/a-alert-dialog";
import { AButton } from "@/components/atoms/a-button";
import { ROUTES, serializeUrl } from "@/lib/configs";

interface ODevicePointBatchEditActionsProps {
  onRegister: () => void;
  isRegistering: boolean;
}

export const ODevicePointBatchEditActions = ({
  onRegister,
  isRegistering,
}: ODevicePointBatchEditActionsProps) => {
  const { t } = useTranslation("device-batch");
  const { deviceId, data } = useDevicePointBatchEditContext();
  const navigate = useNavigate();

  const blockerBack = useBlocker(({ currentLocation, nextLocation }) => {
    return nextLocation.pathname !== currentLocation.pathname && !!data?.deviceId;
  });

  const handleBack = () => {
    navigate(
      serializeUrl(ROUTES.DASHBOARD.UTILITY.DEVICE_EDIT, {
        did: deviceId,
      }),
    );
  };
  return (
    <div className="flex items-center justify-end pt-2 gap-4">
      <AButton
        variant="outline"
        onClick={handleBack}
        className="w-[154px]"
        disabled={isRegistering}
      >
        {t("button.back", { ns: "common" })}
      </AButton>
      <AButton variant="default" onClick={onRegister} loading={isRegistering} className="w-[154px]">
        {t("button.register", { ns: "common" })}
      </AButton>

      <AAlertDialog
        open={blockerBack.state === "blocked"}
        title={t("alerts.back")}
        cancelText={t("button.cancel", { ns: "common" })}
        actionText={t("button.confirm", { ns: "common" })}
        onAction={() => {
          blockerBack?.proceed?.();
        }}
        onCancel={() => blockerBack?.reset?.()}
      />
    </div>
  );
};
