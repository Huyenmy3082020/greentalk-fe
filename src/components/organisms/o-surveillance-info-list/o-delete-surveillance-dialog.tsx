import { useTranslation } from "react-i18next";

import type { SurveillanceInfo, SurveillanceInfoDeleteResponse } from "@/types";

import { MConfirmDeleteDialog } from "@/components/molecules/m-dialog/m-confirm-delete-dialog";
import { notification } from "@/lib/notification";
import { useSurveillanceInfoMutations } from "@/services/hooks";

interface ODeleteSurveillanceDialogProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  points: SurveillanceInfo[];
  onSuccess?: () => void;
}

export const ODeleteSurveillanceDialog = ({
  open,
  points,
  onOpenChange,
  onSuccess,
}: ODeleteSurveillanceDialogProps) => {
  const { t } = useTranslation("surveillance-info");
  const { remove, isDeleting, invalidateSurveillanceInfoList } = useSurveillanceInfoMutations();

  const handleDelete = async () => {
    if (!points.length) return;

    const deletablePoints = points.filter(
      (point) => point.canDelete && point.surveillanceControls.length > 0,
    );
    const skippedCount = points.length - deletablePoints.length;

    if (skippedCount > 0) {
      notification.warning(t("messages.deleteSkipped", { count: skippedCount }));
    }

    if (!deletablePoints.length) {
      onOpenChange?.(false);
      return;
    }

    const results = await Promise.allSettled(deletablePoints.map((point) => remove(point.pointId)));
    const successResults = results.filter(
      (result): result is PromiseFulfilledResult<SurveillanceInfoDeleteResponse> =>
        result.status === "fulfilled",
    );
    const failedCount = results.length - successResults.length;

    if (successResults.length > 0) {
      await invalidateSurveillanceInfoList();
      onSuccess?.();

      if (failedCount === 0) {
        const successMessage =
          successResults.length === 1
            ? (successResults[0].value.message ??
              t("messages.deleteSuccess", { count: successResults.length }))
            : t("messages.deleteSuccess", { count: successResults.length });
        notification.success(successMessage);
      } else {
        notification.warning(
          t("messages.deletePartial", {
            success: successResults.length,
            failed: failedCount,
          }),
        );
      }
    } else {
      notification.error(t("messages.deleteFailed"));
    }

    onOpenChange?.(false);
  };

  return (
    <MConfirmDeleteDialog
      open={open}
      isLoading={isDeleting}
      onOpenChange={onOpenChange}
      onDelete={handleDelete}
    />
  );
};
