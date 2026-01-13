import { useTranslation } from "react-i18next";

import type { CyclePatternList } from "@/types";
import type { Row } from "@tanstack/react-table";

import { ADialog } from "@/components/atoms/a-dialog";
import { useCyclePatternMutations } from "@/services/hooks/use-cycle-pattern";

interface OCyclePatternDeleteDialogProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  patterns: Row<CyclePatternList>["original"][];
  onSuccess?: () => void;
}

export const OCyclePatternDeleteDialog = ({
  open,
  patterns,
  onOpenChange,
  onSuccess,
}: OCyclePatternDeleteDialogProps) => {
  const { t } = useTranslation("cycle-pattern");
  const { removeMany, isDeleting } = useCyclePatternMutations();

  const handleDelete = async () => {
    if (!patterns.length) return;
    await removeMany(patterns.map((p) => p.cyclePatternId));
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
