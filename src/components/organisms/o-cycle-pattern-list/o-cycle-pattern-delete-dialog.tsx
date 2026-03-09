import type { ATableRowsAction } from "@/components/atoms/a-table";
import type { CyclePattern } from "@/types";

import { MConfirmDeleteDialog } from "@/components/molecules/m-dialog";
import { useCyclePatternMutations } from "@/services/hooks";

interface OCyclePatternDeleteDialogProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  patterns: ATableRowsAction<CyclePattern> | null;
  onSuccess?: () => void;
}

export const OCyclePatternDeleteDialog = ({
  open,
  patterns,
  onOpenChange,
  onSuccess,
}: OCyclePatternDeleteDialogProps) => {
  const { remove, isDeleting } = useCyclePatternMutations();
  const handleDelete = async () => {
    const patternId = patterns?.rows[0]?.original?.cyclePatternId;
    if (!patternId) return;
    await remove(String(patternId));
    onSuccess?.();
    onOpenChange?.(false);
  };

  return (
    <MConfirmDeleteDialog
      open={open}
      isLoading={isDeleting}
      onDelete={handleDelete}
      onOpenChange={onOpenChange}
    />
  );
};
