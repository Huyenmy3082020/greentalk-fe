import type { SurveillanceInfo } from "@/types";

import { MConfirmDeleteDialog } from "@/components/molecules/m-dialog/m-confirm-delete-dialog";
import { useSurveillanceInfoMutations } from "@/services/hooks";

interface Props {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  surveillance?: SurveillanceInfo;
}

export const ODeleteSurveillanceDialog = ({ open, surveillance, onOpenChange }: Props) => {
  const { removeSurveillance, isSurveillanceDeleting } = useSurveillanceInfoMutations();

  const handleDelete = async () => {
    if (!surveillance?.id) return;
    await removeSurveillance(surveillance.id, {
      onSettled: () => {
        onOpenChange?.(false);
      },
    });
  };

  return (
    <MConfirmDeleteDialog
      open={open}
      isLoading={isSurveillanceDeleting}
      onOpenChange={onOpenChange}
      onDelete={handleDelete}
    />
  );
};
