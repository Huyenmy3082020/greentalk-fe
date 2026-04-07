import { useTranslation } from "react-i18next";

import { useDevicePointBatchEditContext } from "./o-device-point-batch-edit-provider";

import { AButton } from "@/components/atoms/a-button";
import { MConfirmDeleteDialog } from "@/components/molecules/m-dialog";
import { useDevicePointBatchMutations } from "@/services/hooks";

export const ODeleteDevicePointBatchDialog = () => {
  const { t } = useTranslation("device-batch");
  const { deviceId, deleteConfirm, setDeleteConfirm, dataRefetch } =
    useDevicePointBatchEditContext();
  const { deleteAll, isDeletingAll } = useDevicePointBatchMutations();

  const handleDelete = async () => {
    if (!deviceId) return;
    await deleteAll(deviceId, {
      onSuccess: () => {
        dataRefetch();
      },
      onSettled: () => {
        setDeleteConfirm(false);
      },
    });
  };
  return (
    <div className="flex justify-end">
      <AButton variant="destructive" onClick={() => setDeleteConfirm(true)}>
        {t("deleteAllPoints")}
      </AButton>
      <MConfirmDeleteDialog
        open={deleteConfirm}
        title={t("alerts.deleteAllConfirm")}
        isLoading={isDeletingAll}
        onDelete={handleDelete}
        onCancel={() => setDeleteConfirm(false)}
      />
    </div>
  );
};
