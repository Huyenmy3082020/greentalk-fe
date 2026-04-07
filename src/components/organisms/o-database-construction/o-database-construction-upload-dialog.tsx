import type { TFunction } from "i18next";

import { AAlertDialog } from "@/components/atoms/a-alert-dialog";
import { useUploadFileMutation } from "@/services/hooks";

interface ODatabaseConstructionUploadDialogProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  t: TFunction;
  selectedFile: File | null;
  setSelectedFile: (file: File | null) => void;
  isLoading?: boolean;
}

export const ODatabaseConstructionUploadDialog = ({
  open,
  onOpenChange,
  t,
  selectedFile,
  setSelectedFile,
  isLoading,
}: ODatabaseConstructionUploadDialogProps) => {
  const { uploadFile } = useUploadFileMutation();

  const handleSubmit = async () => {
    uploadFile(selectedFile!);
    onOpenChange?.(false);

    setSelectedFile(null);
  };

  return (
    <AAlertDialog
      open={open}
      title={t("dialog.title")}
      cancelText={t("button.cancel")}
      actionText={t("button.confirm")}
      description={t("dialog.content")}
      onOpenChange={onOpenChange}
      onAction={handleSubmit}
      isLoading={isLoading}
    />
  );
};
