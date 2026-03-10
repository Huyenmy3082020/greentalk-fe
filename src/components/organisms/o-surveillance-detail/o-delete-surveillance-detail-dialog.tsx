import type { SurveillanceDetail, SurveillanceDetailSettings } from "@/types";

import { MConfirmDeleteDialog } from "@/components/molecules/m-dialog/m-confirm-delete-dialog";
import { useSurveillanceInfoMutations } from "@/services/hooks";

interface Props {
  open?: boolean;
  detail?: SurveillanceDetail;
  onOpenChange?: (open: boolean) => void;
  detailSettings?: SurveillanceDetailSettings;
  onSuccess?: () => void;
}

export const ODeleteSurveillanceDetailDialog = ({
  open,
  detailSettings,
  detail,
  onOpenChange,
  onSuccess,
}: Props) => {
  const { isSurveillanceSettingsDeleting, removeSurveillanceSettings } =
    useSurveillanceInfoMutations();
  const handleDelete = async () => {
    if (!detailSettings) return;
    await removeSurveillanceSettings({
      pointId: detail?.pointId,
      hidePeriodGroupId: detailSettings?.periodGroupId,
    });
    onOpenChange?.(false);
    onSuccess?.();
  };

  return (
    <MConfirmDeleteDialog
      open={open}
      isLoading={isSurveillanceSettingsDeleting}
      onOpenChange={onOpenChange}
      onDelete={handleDelete}
    />
  );
};
