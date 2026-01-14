import type { PointInfo } from "@/types";
import type { Row } from "@tanstack/react-table";

import { MConfirmDeleteDialog } from "@/components/molecules/m-dialog/m-confirm-delete-dialog";
import { usePointInfoMutations } from "@/services/hooks";

interface ODeletePointDialogProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  points: Row<PointInfo>["original"][];
  onSuccess?: () => void;
}

export const ODeletePointDialog = ({
  open,
  points,
  onOpenChange,
  onSuccess,
}: ODeletePointDialogProps) => {
  const { remove, isDeleting } = usePointInfoMutations();

  const handleDeletePoint = async () => {
    if (!points.length) return;
    await remove(points.map((p) => String(p.pointId)));
    onSuccess?.();
    onOpenChange?.(false);
  };

  return (
    <MConfirmDeleteDialog
      open={open}
      isLoading={isDeleting}
      onOpenChange={onOpenChange}
      onDelete={handleDeletePoint}
    />
  );
};
