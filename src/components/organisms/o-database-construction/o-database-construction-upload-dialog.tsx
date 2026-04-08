import type { TFunction } from "i18next";

import { AAlertDialog } from "@/components/atoms/a-alert-dialog";
import { useUploadFileMutation } from "@/services/hooks";

interface ODatabaseConstructionUploadDialogProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  t: TFunction;
  selectedFile: File | null;
  setSelectedFile: (file: File | null) => void;
}

export const ODatabaseConstructionUploadDialog = ({
  open,
  onOpenChange,
  t,
  selectedFile,
  setSelectedFile,
}: ODatabaseConstructionUploadDialogProps) => {
  const { uploadFile, isUploading } = useUploadFileMutation();

  const handleSubmit = async () => {
    uploadFile(selectedFile!);
    onOpenChange?.(false);

    setSelectedFile(null);
  };

  return (
    <AAlertDialog
      open={open}
      title={t("dialog.uploadTitle")}
      cancelText={t("button.cancel")}
      actionText={t("button.confirm")}
      description={t("dialog.uploadContent")}
      onOpenChange={onOpenChange}
      onAction={handleSubmit}
      isLoading={isUploading}
    />
  );
};
