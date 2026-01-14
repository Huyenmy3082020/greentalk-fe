import { useTranslation } from "react-i18next";

import type { MConfirmDeleteDialogProps } from "./m-dialog.types";

import { ADialog } from "@/components/atoms/a-dialog";

export const MConfirmDeleteDialog = ({
  open,
  onOpenChange,
  onDelete,
  isLoading,
}: MConfirmDeleteDialogProps) => {
  const { t } = useTranslation("common");
  return (
    <ADialog
      open={open}
      isLoading={isLoading}
      onOpenChange={onOpenChange}
      title={t("confirmDelete.title")}
      cancelText={t("button.cancel")}
      actionText={t("button.delete")}
      description={t("confirmDelete.message")}
      actionButtonProps={{ disabled: isLoading }}
      onAction={onDelete}
      variant="destructive"
    />
  );
};
