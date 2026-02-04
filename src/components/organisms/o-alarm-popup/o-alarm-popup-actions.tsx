import { useTranslation } from "react-i18next";

import { AButton } from "@/components/atoms/a-button";
import { handleError } from "@/lib/error-handler";
import { useAlarmPopupMutations } from "@/services/hooks";
import { AlarmStatus, type Alarm, type AlarmStatusType, type AppError } from "@/types";

interface Props {
  status: AlarmStatusType;
  data?: Alarm;
}

export function OAlarmPopupActions({ data, status }: Props) {
  const { t } = useTranslation("alarm-popup");
  const { confirmAlarm, isMutating } = useAlarmPopupMutations();

  const isRestored = status === AlarmStatus.RESTORE;

  const handleConfirm = () => {
    if (!data?.eventId) return;
    const params = {
      eventId: data?.eventId,
    };
    confirmAlarm(params, {
      onSuccess: () => {
        window.close();
      },
      onError: (error: AppError) => {
        handleError(error);
      },
    });
  };

  const handleCancel = () => {
    window.close();
  };

  const handleOk = () => {
    window.close();
  };

  if (isRestored) {
    // 復旧時 - Only OK button
    return (
      <div className="flex justify-end">
        <AButton variant="outline" onClick={handleOk} className="min-w-[80px]">
          {t("ok")}
        </AButton>
      </div>
    );
  }

  // 発生時 - Confirm and Cancel buttons
  return (
    <div className="flex justify-end gap-3">
      <AButton
        variant="outline"
        onClick={handleCancel}
        disabled={isMutating}
        className="min-w-[120px]"
      >
        {t("notYet")}
      </AButton>
      <AButton
        variant="outline"
        onClick={handleConfirm}
        disabled={isMutating}
        className="min-w-[120px]"
        loading={isMutating}
      >
        {t("acknowledge")}
      </AButton>
    </div>
  );
}
