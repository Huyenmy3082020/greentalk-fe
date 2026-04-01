import { ODeleteDevicePointBatchDialog } from "./o-delete-device-point-batch-dialog";
import { ODevicePointBatchEditActions } from "./o-device-point-batch-edit-actions";
import { ODevicePointBatchEditInfo } from "./o-device-point-batch-edit-info";
import { ODevicePointBatchEditPattern } from "./o-device-point-batch-edit-pattern";
import { useDevicePointBatchEditContext } from "./o-device-point-batch-edit-provider";
import { ODevicePointBatchEditTabs } from "./o-device-point-batch-edit-tabs";

import { APageLoading } from "@/components/atoms/a-loading";

export const ODevicePointBatchEdit = () => {
  const { isLoading } = useDevicePointBatchEditContext();
  const handleRegister = () => {
    // TODO: implement register logic
  };

  if (isLoading) return <APageLoading />;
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
