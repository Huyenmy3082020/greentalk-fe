import type { TFunction } from "i18next";

import { AAlertDialog } from "@/components/atoms/a-alert-dialog";
import { useCreateFileMutation } from "@/services/hooks";

interface ODatabaseConstructionDialogProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  t: TFunction;
}

export const ODatabaseConstructionDialog = ({
  open,
  onOpenChange,
  t,
}: ODatabaseConstructionDialogProps) => {
  const { createFile, isLoading } = useCreateFileMutation();

  const handleSubmit = async () => {
    try {
      await createFile();
      onOpenChange?.(false);
    } catch (error) {
      console.error("Create database construction failed:", error);
    }
  };

  return (
    <AAlertDialog
      open={open}
      title={t("dialog.downloadTitle")}
      cancelText={t("button.cancel")}
      actionText={t("button.confirm")}
      description={t("dialog.downloadContent")}
      onOpenChange={onOpenChange}
      onAction={handleSubmit}
      isLoading={isLoading}
    />
  );
};
