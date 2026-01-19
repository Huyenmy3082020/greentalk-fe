import type { PointGroupList } from "@/types";
import type { Row } from "@tanstack/react-table";

import { MConfirmDeleteDialog } from "@/components/molecules/m-dialog/m-confirm-delete-dialog";
import { usePointGroupMutations } from "@/services/hooks/use-point-group";

interface OGroupPointDeleteProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  groups: Row<PointGroupList>[];
  onSuccess?: () => void;
}

export const OGroupPointDelete = ({
  open,
  groups,
  onOpenChange,
  onSuccess,
}: OGroupPointDeleteProps) => {
  const { remove, isDeleting } = usePointGroupMutations();

  const handleDeleteGroup = async () => {
    if (!groups.length) return;

    await Promise.all(groups.map((g) => remove(String(g.original.groupId))));

    onSuccess?.();
    onOpenChange?.(false);
  };

  return (
    <MConfirmDeleteDialog
      open={open}
      isLoading={isDeleting}
      onOpenChange={onOpenChange}
      onDelete={handleDeleteGroup}
    />
  );
};
