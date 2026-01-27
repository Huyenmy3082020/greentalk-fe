// import { ODeleteDeviceRestrictedDialog } from "./o-device-delete-restricted-dialog";

import { useTranslation } from "react-i18next";

import type { Alarm } from "@/types";

import { MConfirmDeleteDialog } from "@/components/molecules/m-dialog";
import { useAlarmMutations } from "@/services/hooks/use-alarm.type";

interface OAlarmConfirmDialogProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  alarm: Alarm | null;
  mode: number | undefined;
  onSuccess?: () => void;
}
export const OAlarmConfirmDialog = ({
  open,
  alarm,
  mode,
  onOpenChange,
  onSuccess,
}: OAlarmConfirmDialogProps) => {
  const { confirmAlarm, cancelConfirmAlarm, isLoading } = useAlarmMutations();

  const { t } = useTranslation("alarm");
  const handleSubmit = async () => {
    if (!alarm) return;
    if (mode === 1) {
      await confirmAlarm({ eventIdList: [alarm.eventId] });
    } else {
      await cancelConfirmAlarm({ eventIdList: [alarm.eventId] });
    }

    onSuccess?.();
    onOpenChange?.(false);
  };

  return (
    <MConfirmDeleteDialog
      open={open}
      onOpenChange={onOpenChange}
      onDelete={handleSubmit}
      isLoading={isLoading}
      title={t("confirmTitle")}
      confirmText={t("cancleConfirm")}
    />
  );
};
