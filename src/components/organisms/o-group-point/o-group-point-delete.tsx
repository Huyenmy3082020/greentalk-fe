import type { PointGroupInfoResponse } from "@/types";
import type { Row } from "@tanstack/react-table";

import { MConfirmDeleteDialog } from "@/components/molecules/m-dialog/m-confirm-delete-dialog";
import { usePointGroupMutations } from "@/services/hooks/use-point-group";

/** Default group (ID = 0) cannot be deleted */
const DEFAULT_GROUP_ID = 0;

interface OGroupPointDeleteProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  groups: Row<PointGroupInfoResponse>[];
  onSuccess?: () => void;
}

export const OGroupPointDelete = ({
  open,
  groups,
  onOpenChange,
  onSuccess,
}: OGroupPointDeleteProps) => {
  const { deleteGroup, isDeletingGroup } = usePointGroupMutations();

  /**
   * Handle delete: filters out default group and calls deleteGroup API
   */
  const handleDeleteGroup = async () => {
    if (!groups.length) return;

    /** Filter out default groups which cannot be deleted */
    const deletableGroups = groups.filter((g) => g.original.groupId !== DEFAULT_GROUP_ID);

    await Promise.all(deletableGroups.map((g) => deleteGroup(g.original.groupId)));

    onSuccess?.();
    onOpenChange?.(false);
  };

  return (
    <MConfirmDeleteDialog
      open={open}
      isLoading={isDeletingGroup}
      onOpenChange={onOpenChange}
      onDelete={handleDeleteGroup}
    />
  );
};
