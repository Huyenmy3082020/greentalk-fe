import { useTranslation } from "react-i18next";

import { useDevicePointBatchEditContext } from "./o-device-point-batch-edit-provider";

import { AButton } from "@/components/atoms/a-button";
import { MConfirmDeleteDialog } from "@/components/molecules/m-dialog";

export const ODeleteDevicePointBatchDialog = () => {
  const { t } = useTranslation("device-batch");
  const { deleteConfirm, setDeleteConfirm } = useDevicePointBatchEditContext();

  const handleDelete = () => {};
  return (
    <div className="flex justify-end">
      <AButton variant="destructive" onClick={() => setDeleteConfirm(true)}>
        {t("deleteAllPoints")}
      </AButton>
      <MConfirmDeleteDialog
        open={deleteConfirm}
        title={t("alerts.deleteAllConfirm")}
        isLoading={false}
        onDelete={handleDelete}
        onCancel={() => setDeleteConfirm(false)}
      />
    </div>
  );
};
