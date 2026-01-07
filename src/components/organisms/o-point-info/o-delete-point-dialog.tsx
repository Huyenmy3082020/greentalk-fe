import { useTranslation } from "react-i18next";

import type { PointInfo } from "@/types";
import type { Row } from "@tanstack/react-table";

import { ADialog } from "@/components/atoms/a-dialog";

interface ODeletePointDialogProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  points: Row<PointInfo>["original"][];
  onSuccess?: () => void;
}

export const ODeletePointDialog = ({
  open,
  points,
  onOpenChange,
  onSuccess,
}: ODeletePointDialogProps) => {
  const { t } = useTranslation("point-info");

  const handleDeletePoint = () => {
    console.log("points", points);
    onSuccess?.();
  };

  return (
    <ADialog
      open={open}
      onOpenChange={onOpenChange}
      title={t("confirmDelete.title")}
      cancelText={t("confirmDelete.cancel")}
      actionText={t("confirmDelete.confirm")}
      description={t("confirmDelete.message")}
      onCancel={handleDeletePoint}
      variant="destructive"
    />
  );
};
