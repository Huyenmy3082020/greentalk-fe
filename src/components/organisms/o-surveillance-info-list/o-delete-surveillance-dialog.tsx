import type { SurveillanceInfo } from "@/types";

import { MConfirmDeleteDialog } from "@/components/molecules/m-dialog/m-confirm-delete-dialog";
import { useSurveillanceInfoMutations } from "@/services/hooks";

interface ODeleteSurveillanceDialogProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  surveillance?: SurveillanceInfo;
}

export const ODeleteSurveillanceDialog = ({
  open,
  surveillance,
  onOpenChange,
}: ODeleteSurveillanceDialogProps) => {
  const { remove, isDeleting } = useSurveillanceInfoMutations();

  const handleDelete = async () => {
    if (!surveillance?.id) return;
    remove(surveillance.id);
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
