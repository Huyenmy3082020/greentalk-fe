import { useTranslation } from "react-i18next";

import { AAlertDialog } from "@/components/atoms/a-alert-dialog";

interface ODeleteDeviceRestrictedDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
}

export const ODeleteDeviceRestrictedDialog = ({
  open,
  onOpenChange,
  title,
}: ODeleteDeviceRestrictedDialogProps) => {
  const { t } = useTranslation("device");
  return (
    <AAlertDialog
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      description={t("deviceDeleteRestrictedDialog.description")}
      actionText={"OK"}
      cancelText={undefined}
      onAction={() => onOpenChange(false)}
      variant="destructive"
    />
  );
};
