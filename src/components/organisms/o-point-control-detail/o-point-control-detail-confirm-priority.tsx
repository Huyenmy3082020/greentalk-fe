import type { TFunction } from "i18next";

import { AAlertDialog } from "@/components/atoms/a-alert-dialog";

interface OPointControlDetailConfirmProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  onConfirm?: () => void;
  isLoading?: boolean;
  t: TFunction;
}

export const OPointControlDetailConfirm = ({
  open,
  onOpenChange,
  onConfirm,
  isLoading,
  t,
}: OPointControlDetailConfirmProps) => {
  const handleAction = () => {
    onConfirm?.();
  };

  return (
    <AAlertDialog
      open={open}
      onOpenChange={onOpenChange}
      title={t("button.title")}
      description={t("button.description")}
      cancelText={t("button.cancelText")}
      actionText={t("button.actionText")}
      variant="default"
      isLoading={isLoading}
      onAction={handleAction}
      onCancel={() => onOpenChange?.(false)}
    />
  );
};
