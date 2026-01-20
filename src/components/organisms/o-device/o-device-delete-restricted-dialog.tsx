import { MConfirmDeleteDialog } from "@/components/molecules/m-dialog";

export const ODeleteDeviceRestrictedDialog = ({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) => {
  return (
    <MConfirmDeleteDialog
      open={open}
      onOpenChange={onOpenChange}
      // actionText="OK"
      isLoading
      onDelete={() => onOpenChange(false)}
    />
  );
};
