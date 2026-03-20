import { useTranslation } from "react-i18next";

import type { MConfirmDeleteDialogProps } from "./m-dialog.types";

import { AAlertDialog } from "@/components/atoms/a-alert-dialog";

export const MConfirmDeleteDialog = ({
  open,
  onOpenChange,
  onDelete,
  isLoading,
  title,
  ...props
}: MConfirmDeleteDialogProps) => {
  const { t } = useTranslation("common");
  return (
    <AAlertDialog
      open={open}
      isLoading={isLoading}
      onOpenChange={onOpenChange}
      title={title ?? t("confirmDelete.title")}
      cancelText={t("button.cancel")}
      actionText={t("button.delete")}
      description={t("confirmDelete.message")}
      actionButtonProps={{ disabled: isLoading }}
      cancelButtonProps={{
        disabled: isLoading,
      }}
      onAction={onDelete}
      variant="destructive"
      {...props}
    />
  );
};
