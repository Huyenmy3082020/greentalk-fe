// import { ODeleteDeviceRestrictedDialog } from "./o-device-delete-restricted-dialog";

import type { Device } from "@/types";
import type { Row } from "@tanstack/react-table";

import { MConfirmDeleteDialog } from "@/components/molecules/m-dialog";
import { useDeviceMutations } from "@/services/hooks";

interface ODeleteDeviceDialogProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  devices: Row<Device>["original"][];
  onSuccess?: () => void;
}
export const ODeleteDeviceDialog = ({
  open,
  devices,
  onOpenChange,
  onSuccess,
}: ODeleteDeviceDialogProps) => {
  const { remove, isDeleting } = useDeviceMutations();
  // const [openRestricted, setOpenRestricted] = React.useState(false);
  // const [restrictedMessage, setRestrictedMessage] = React.useState<string>("");
  // const handleDeleteDevice = async () => {
  //   try {
  //     const dto = devices.map((device) => ({
  //       deviceId: Number(device.deviceId),
  //       updateTime: String(device.updateDate),
  //     }));

  //     await remove(dto);

  //     onSuccess?.();
  //     onOpenChange?.(false);
  //   } catch (error: any) {
  //     onOpenChange?.(false);
  //     setRestrictedMessage(error.response.data.message);
  //     setOpenRestricted(true);
  //   }
  // };

  const handleDeleteDevice = async () => {
    if (!devices.length) return;

    const dto = devices.map((device) => ({
      deviceId: Number(device.deviceId),
      updateTime: String(device.updateDate),
    }));

    await remove(dto, {
      onSuccess: () => {
        onSuccess?.();
      },
      onSettled: () => {
        onOpenChange?.(false);
      },
    });
  };
  return (
    <>
      <MConfirmDeleteDialog
        open={open}
        onOpenChange={onOpenChange}
        onDelete={handleDeleteDevice}
        isLoading={isDeleting}
      />
      {/* <ODeleteDeviceRestrictedDialog
        open={openRestricted}
        onOpenChange={setOpenRestricted}
        title={restrictedMessage}
      /> */}
    </>
  );
};
