import React from "react";
import { useTranslation } from "react-i18next";

import { ODatabaseConstructionDownload } from "./o-database-construction-download";
import { ODatabaseConstructionHistory } from "./o-database-construction-history";
import { ODatabaseConstructionUpload } from "./o-database-construction-upload";

import { AButton } from "@/components/atoms/a-button";
import { ButtonText } from "@/components/atoms/a-typography";
import { notification } from "@/lib/notification";
import {
  useDatabaseConstructionCreateMutation,
  useDatabaseConstructionHistoryQuery,
  useDatabaseConstructionUpdateMutation,
  useDatabaseConstructionUploadMutation,
} from "@/services/hooks";

/**
 * Description: Main container organism for the Database Construction page.
 * Manages file selection state and orchestrates Download, Upload, and History sub-organisms.
 * Uses custom hooks for API interactions (mock mode supported via USE_MOCK flag).
 * @returns The complete Database Construction page content
 */
export const ODatabaseConstruction = () => {
  const { t } = useTranslation("database-construction");

  const [selectedFile, setSelectedFile] = React.useState<File | null>(null);

  const { data: historyData, isLoading: isHistoryLoading } = useDatabaseConstructionHistoryQuery();
  const createMutation = useDatabaseConstructionCreateMutation();
  const uploadMutation = useDatabaseConstructionUploadMutation();
  const updateMutation = useDatabaseConstructionUpdateMutation();

  /**
   * Description: Triggers file creation (download) via mutation hook.
   */
  const handleCreateFile = React.useCallback(() => {
    createMutation.mutate(undefined, {
      onSuccess: () => {
        notification.success(t("downloadSection.createFile"));
      },
    });
  }, [createMutation, t]);

  /**
   * Description: Triggers file upload via mutation hook.
   * Logs the file info to console and resets selection on success.
   */
  const handleUpload = React.useCallback(() => {
    if (!selectedFile) return;

    uploadMutation.mutate(selectedFile, {
      onSuccess: () => {
        setSelectedFile(null);
        notification.success(t("uploadSection.upload"));
      },
    });
  }, [selectedFile, uploadMutation, t]);

  /**
   * Description: Triggers database update via mutation hook.
   */
  const handleUpdate = React.useCallback(() => {
    updateMutation.mutate(undefined, {
      onSuccess: () => {
        notification.success(t("common:button.update"));
      },
    });
  }, [updateMutation, t]);

  return (
    <div className="flex flex-col gap-8">
      <div className="flex justify-end">
        <AButton
          className="w-[10%] h-[38px]"
          onClick={handleUpdate}
          loading={updateMutation.isPending}
        >
          <ButtonText>{t("common:button.update")}</ButtonText>
        </AButton>
      </div>

      {/* Download + Upload cards row */}
      <div className="flex flex-col gap-8 lg:flex-row">
        <ODatabaseConstructionDownload
          onCreateFile={handleCreateFile}
          isCreating={createMutation.isPending}
        />
        <ODatabaseConstructionUpload
          selectedFile={selectedFile}
          onFileSelect={setSelectedFile}
          onUpload={handleUpload}
          isUploading={uploadMutation.isPending}
        />
      </div>

      {/* History table */}
      <ODatabaseConstructionHistory data={historyData} isLoading={isHistoryLoading} />
    </div>
  );
};
