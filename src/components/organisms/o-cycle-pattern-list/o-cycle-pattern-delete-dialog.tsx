import { useTranslation } from "react-i18next";

import type { ATableRowAction } from "@/components/atoms/a-table";
import type { CyclePattern } from "@/types";

import { ADialog } from "@/components/atoms/a-dialog";
import { useCyclePatternMutations } from "@/services/hooks";

interface OCyclePatternDeleteDialogProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  patterns: ATableRowAction<CyclePattern> | null;
  onSuccess?: () => void;
}

export const OCyclePatternDeleteDialog = ({
  open,
  patterns,
  onOpenChange,
  onSuccess,
}: OCyclePatternDeleteDialogProps) => {
  const { t } = useTranslation("cycle-pattern");
  const { remove, isDeleting } = useCyclePatternMutations();
  const handleDelete = async () => {
    const patternId = patterns?.rows[0]?.original?.cyclePatternId;
    if (!patternId) return;
    await remove(patternId);
    onSuccess?.();
    onOpenChange?.(false);
  };

  return (
    <ADialog
      open={open}
      onOpenChange={onOpenChange}
      title={t("confirmDelete.title")}
      cancelText={t("confirmDelete.cancel")}
      actionText={t("confirmDelete.confirm")}
      description={t("confirmDelete.message")}
      actionButtonProps={{ disabled: isDeleting }}
      onAction={handleDelete}
      variant="destructive"
    />
  );
};
