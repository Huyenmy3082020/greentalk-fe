import type { DeviceList } from "@/types";
import type { Row } from "@tanstack/react-table";

import { MConfirmDeleteDialog } from "@/components/molecules/m-dialog";
import { useDeviceMutations } from "@/services/hooks";

interface ODeleteDeviceDialogProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  devices: Row<DeviceList>["original"][];
  onSuccess?: () => void;
}
export const ODeleteDeviceDialog = ({
  open,
  devices,
  onOpenChange,
  onSuccess,
}: ODeleteDeviceDialogProps) => {
  const { removeMany, isDeleting } = useDeviceMutations();

  const handleDeleteDevice = async () => {
    const deviceIds = devices.map((device) => device.deviceId);
    await removeMany(deviceIds);
    onSuccess?.();
    onOpenChange?.(false);
  };

  return (
    <MConfirmDeleteDialog
      open={open}
      onOpenChange={onOpenChange}
      onDelete={handleDeleteDevice}
      isLoading={isDeleting}
    />
  );
};
