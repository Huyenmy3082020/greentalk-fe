import {
  ODevicePointBatchEdit,
  ODevicePointBatchEditProvider,
} from "@/components/organisms/o-device-point-batch-edit";

export default function DevicePointBatchEditPage() {
  return (
    <ODevicePointBatchEditProvider>
      <ODevicePointBatchEdit />;
    </ODevicePointBatchEditProvider>
  );
}
