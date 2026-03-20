import { useShallow } from "zustand/shallow";

import type { PointInfo } from "@/types";
import type { Row } from "@tanstack/react-table";

import { MConfirmDeleteDialog } from "@/components/molecules/m-dialog/m-confirm-delete-dialog";
import { usePointInfoMutations } from "@/services/hooks";
import { usePointSelectStore } from "@/stores";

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
  const { removeDeletedPoints } = usePointSelectStore(
    useShallow((state) => ({
      removeDeletedPoints: state.removeDeletedPoints,
    })),
  );

  const handleDeletePoint = async () => {
    if (!points.length) return;
    const deletedPointIds = points.map((p) => String(p.pointId));
    await remove(
      points.map((p) => String(p.pointId)),
      {
        onSuccess: () => {
          removeDeletedPoints(deletedPointIds);
          onSuccess?.();
        },
        onSettled: () => {
          onOpenChange?.(false);
        },
      },
    );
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
