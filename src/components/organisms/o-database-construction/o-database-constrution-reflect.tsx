import type { TFunction } from "i18next";

import { AAlertDialog } from "@/components/atoms/a-alert-dialog";
import { useReflectFileMutation } from "@/services/hooks";

interface ODatabaseConstructionReflectDialogProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  t: TFunction;
}

export const ODatabaseConstructionReflectDialog = ({
  open,
  onOpenChange,
  t,
}: ODatabaseConstructionReflectDialogProps) => {
  const { reflectFile, isReflecting } = useReflectFileMutation();

  const handleSubmit = async () => {
    try {
      await reflectFile();
      onOpenChange?.(false);
    } catch (error) {
      console.error("Create database construction failed:", error);
    }
  };

  return (
    <AAlertDialog
      open={open}
      title={t("dialog.reflectTitle")}
      cancelText={t("button.cancel")}
      actionText={t("button.confirm")}
      description={t("dialog.reflectContent")}
      onOpenChange={onOpenChange}
      onAction={handleSubmit}
      isLoading={isReflecting}
    />
  );
};
