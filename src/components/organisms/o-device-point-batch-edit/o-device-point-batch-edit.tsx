import { ODeleteDevicePointBatchDialog } from "./o-delete-device-point-batch-dialog";
import { ODevicePointBatchEditActions } from "./o-device-point-batch-edit-actions";
import { ODevicePointBatchEditInfo } from "./o-device-point-batch-edit-info";
import { ODevicePointBatchEditPattern } from "./o-device-point-batch-edit-pattern";
import { ODevicePointBatchEditTabs } from "./o-device-point-batch-edit-tabs";

export const ODevicePointBatchEdit = () => {
  const handleRegister = () => {
    // TODO: implement register logic
  };

  return (
    <div className="flex flex-col gap-6 w-full">
      <ODevicePointBatchEditInfo />
      <ODevicePointBatchEditPattern />
      <ODeleteDevicePointBatchDialog />
      <ODevicePointBatchEditTabs />
      <ODevicePointBatchEditActions onRegister={handleRegister} isRegistering={false} />
    </div>
  );
};
