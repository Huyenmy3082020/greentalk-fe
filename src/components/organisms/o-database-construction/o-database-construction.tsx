import { useQueryClient } from "@tanstack/react-query";
import React from "react";
import { useTranslation } from "react-i18next";

import { ODatabaseConstructionDeleteDialog } from "./o-database-construction-delete-dialog";
import { ODatabaseConstructionDialog } from "./o-database-construction-dialog";
import { ODatabaseConstructionDownload } from "./o-database-construction-download";
import { ODatabaseConstructionHistory } from "./o-database-construction-history";
import { ODatabaseConstructionUpload } from "./o-database-construction-upload";
import { ODatabaseConstructionReflectDialog } from "./o-database-constrution-reflect";

import { AButton } from "@/components/atoms/a-button";
import { ButtonText } from "@/components/atoms/a-typography";
import { QUERY_KEYS } from "@/lib/configs";
import { notification } from "@/lib/notification";
import {
  useDatabaseConstructionHistoryQuery,
  useDatabaseConstructionPageDataQuery,
  useDownloadFileMutation,
  useUploadFileMutation,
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
  const { data: pageData } = useDatabaseConstructionPageDataQuery();

  const { uploadFile, isUploading } = useUploadFileMutation();
  const { downloadFile } = useDownloadFileMutation({
    downloadFileName: pageData?.downloadFileName,
  });

  const [open, setOpen] = React.useState(false);
  const [openDeleteDialog, setOpenDeleteDialog] = React.useState(false);
  const [openReflectDialog, setOpenReflectDialog] = React.useState(false);

  const handleCreateFile = () => {
    setOpen(true);
  };

  const handleUpload = () => {
    if (!selectedFile) {
      notification.error(t("uploadSection.noFileSelected"));
      return;
    }
    uploadFile(selectedFile!);
  };

  const queryClient = useQueryClient();

  const handleUpdate = async () => {
    setSelectedFile(null);
    await queryClient.invalidateQueries({
      queryKey: QUERY_KEYS.DATABASE_CONSTRUCTION.GET_PAGE_DATA,
    });
  };

  const handleOnApply = () => {
    setOpenReflectDialog(true);
  };

  const handleDeleteFile = () => {
    setOpenDeleteDialog(true);
  };

  const handleDownloadFile = () => {
    downloadFile();
  };
  return (
    <>
      <div className="flex flex-col gap-8">
        {/* Download + Upload cards row */}
        <div className="flex flex-col gap-8 lg:flex-row">
          <ODatabaseConstructionDownload
            onCreateFile={handleCreateFile}
            onDownload={handleDownloadFile}
            downloadFileName={pageData?.downloadFileName}
            downloadFileMakeDate={pageData?.downloadFileMakeDate}
          />
          <ODatabaseConstructionUpload
            selectedFile={selectedFile}
            onFileSelect={setSelectedFile}
            isUploading={isUploading}
            onUpload={handleUpload}
            onApply={handleOnApply}
            onDelete={handleDeleteFile}
            uploadedAt={historyData[0]?.uploadTime}
            uploadFileName={pageData?.uploadFileName}
            uploadFileDate={pageData?.uploadFileDate}
          />
        </div>

        {/* History table */}
        <ODatabaseConstructionHistory data={historyData} isLoading={isHistoryLoading} />

        <div className="flex justify-end">
          <AButton className="h-[38px] min-w-[120px]" onClick={handleUpdate}>
            <ButtonText>{t("common:button.update")}</ButtonText>
          </AButton>
        </div>
      </div>
      <ODatabaseConstructionDialog open={open} onOpenChange={setOpen} t={t} />
      <ODatabaseConstructionDeleteDialog
        open={openDeleteDialog}
        onOpenChange={setOpenDeleteDialog}
      />
      <ODatabaseConstructionReflectDialog
        open={openReflectDialog}
        onOpenChange={setOpenReflectDialog}
        t={t}
      />
    </>
  );
};
