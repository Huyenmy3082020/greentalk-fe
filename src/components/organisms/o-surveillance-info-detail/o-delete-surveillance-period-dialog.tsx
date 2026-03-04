import React from "react";
import { useTranslation } from "react-i18next";

import type { SurveillanceInfoDetailRow } from "@/types";

import { MConfirmDeleteDialog } from "@/components/molecules/m-dialog/m-confirm-delete-dialog";
import { notification } from "@/lib/notification";
import { useSurveillanceInfoMutations } from "@/services/hooks";

interface ODeleteSurveillancePeriodDialogProps {
  open?: boolean;
  pointId: number;
  row?: SurveillanceInfoDetailRow | null;
  onOpenChange?: (open: boolean) => void;
  onSuccess?: () => void;
  onDeletingChange?: (isDeleting: boolean) => void;
}

export const ODeleteSurveillancePeriodDialog = ({
  open,
  pointId,
  row,
  onOpenChange,
  onSuccess,
  onDeletingChange,
}: ODeleteSurveillancePeriodDialogProps) => {
  const { t } = useTranslation("surveillance-info");
  const {
    removePeriodGroup,
    isDeletingPeriodGroup,
    invalidateSurveillanceInfoList,
    invalidateSurveillanceInfoDetail,
    invalidateSurveillanceAlertHistory,
  } = useSurveillanceInfoMutations();

  React.useEffect(() => {
    onDeletingChange?.(isDeletingPeriodGroup);
  }, [isDeletingPeriodGroup, onDeletingChange]);

  const handleDelete = async () => {
    if (!row || pointId <= 0) return;

    try {
      const response = await removePeriodGroup({
        pointId,
        periodGroupId: row.periodGroupId,
      });

      await Promise.all([
        invalidateSurveillanceInfoList(),
        invalidateSurveillanceInfoDetail(pointId),
        invalidateSurveillanceAlertHistory(),
      ]);

      notification.success(response.message ?? t("detail.messages.deleteSuccess"));
      onSuccess?.();
      onOpenChange?.(false);
    } catch {
      notification.error(t("detail.messages.deleteFailed"));
    }
  };

  return (
    <MConfirmDeleteDialog
      open={open}
      isLoading={isDeletingPeriodGroup}
      onOpenChange={onOpenChange}
      onDelete={handleDelete}
    />
  );
};
