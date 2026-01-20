import { useTranslation } from "react-i18next";

import type { User } from "@/types";
import type { Row } from "@tanstack/react-table";

import { AAlertDialog } from "@/components/atoms/a-alert-dialog";
import { useUserMutations } from "@/services/hooks/use-list-user";

interface ODeleteUserDialogProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  users: Row<User>["original"][];
  onSuccess?: () => void;
}

export const ODeleteUserDialog = ({
  open,
  users,
  onOpenChange,
  onSuccess,
}: ODeleteUserDialogProps) => {
  const { t } = useTranslation("user");
  const { removeMany, isDeleting } = useUserMutations();

  const handleDeleteUser = async () => {
    await removeMany(users.map((u) => u.userId));
    onSuccess?.();
    onOpenChange?.(false);
  };

  return (
    <AAlertDialog
      open={open}
      onOpenChange={onOpenChange}
      title={t("confirmDelete.title")}
      cancelText={t("confirmDelete.cancel")}
      actionText={t("confirmDelete.confirm")}
      description={t("confirmDelete.message")}
      actionButtonProps={{ disabled: isDeleting }}
      onAction={handleDeleteUser}
      variant="destructive"
    />
  );
};
