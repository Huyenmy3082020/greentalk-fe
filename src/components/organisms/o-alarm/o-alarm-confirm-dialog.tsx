import { useTranslation } from "react-i18next";

import type { Alarm } from "@/types";

import { AAlertDialog } from "@/components/atoms/a-alert-dialog";
import { useAlarmMutations } from "@/services/hooks";

interface OAlarmConfirmDialogProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  alarm: Alarm | null;
  onSuccess?: () => void;
}

export const OAlarmConfirmDialog = ({
  open,
  alarm,
  onOpenChange,
  onSuccess,
}: OAlarmConfirmDialogProps) => {
  const { updateConfirmAlarm, isLoading } = useAlarmMutations();
  const { t } = useTranslation("alarm");
  const { t: tCommon } = useTranslation("common");

  const isConfirmed = alarm?.alertConfirmed;

  const title = isConfirmed ? t("unconfirmTitle") : t("confirmTitle");

  // FIXME: t("confirmDescription")
  const description = isConfirmed ? t("unconfirmDescription") : "";

  const actionText = isConfirmed ? t("undo") : tCommon("button.decide");

  const handleSubmit = async () => {
    if (!alarm) return;

    await updateConfirmAlarm({
      eventId: alarm.eventId,
    });

    onSuccess?.();
    onOpenChange?.(false);
  };

  return (
    <AAlertDialog
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      description={description}
      actionText={actionText}
      cancelText={tCommon("button.cancel")}
      onAction={handleSubmit}
      isLoading={isLoading}
      variant="default"
    />
  );
};
