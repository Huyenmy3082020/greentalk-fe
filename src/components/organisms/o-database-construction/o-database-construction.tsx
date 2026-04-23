import React from "react";
import { useTranslation } from "react-i18next";

import { ODatabaseConstructionDeleteDialog } from "./o-database-construction-delete-dialog";
import { ODatabaseConstructionDownload } from "./o-database-construction-download";
import { ODatabaseConstructionDialog } from "./o-database-construction-download-dialog";
import { ODatabaseConstructionHistory } from "./o-database-construction-history";
import { ODatabaseConstructionUpload } from "./o-database-construction-upload";
import { ODatabaseConstructionUploadDialog } from "./o-database-construction-upload-dialog";
import { ODatabaseConstructionReflectDialog } from "./o-database-constrution-reflect";

import { AButton } from "@/components/atoms/a-button";
import { ButtonText } from "@/components/atoms/a-typography";
import { notification } from "@/lib/notification";
import {
  useCreateFileMutation,
  useDatabaseConstructionHistoryQuery,
  useDatabaseConstructionPageDataQuery,
  useDownloadFileMutation,
  useInvalidateDatabaseConstructionQueries,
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
  const { invalidatePageData, invalidateFileHistory } = useInvalidateDatabaseConstructionQueries();

  const { downloadFile } = useDownloadFileMutation({
    downloadFileName: pageData?.downloadFileName,
  });

  const { createFile } = useCreateFileMutation();
  const [open, setOpen] = React.useState(false);
  const [openDeleteDialog, setOpenDeleteDialog] = React.useState(false);
  const [openReflectDialog, setOpenReflectDialog] = React.useState(false);
  const [openUploadDialog, setOpenUploadDialog] = React.useState(false);

  const handleCreateFile = () => {
    if (pageData?.downloadFileName) {
      setOpen(true);
    } else {
      createFile();
    }
  };

  const { uploadFile, isUploading } = useUploadFileMutation();
  const handleUpload = async () => {
    if (!selectedFile) {
      notification.error(t("uploadSection.noFileSelected"));
      return;
    }
    if (!selectedFile.name.toLowerCase().endsWith(".gt")) {
      await uploadFile(selectedFile);
      setOpenUploadDialog(false);
      setSelectedFile(null);
      return;
    }
    if (selectedFile.size === 0) {
      notification.error(t("uploadSection.emptyFile"));
      return;
    }
    if (pageData?.uploadFileName === null) {
      try {
        await uploadFile(selectedFile);
        setSelectedFile(null);
      } catch (error) {
        console.error(error);
      }
    } else {
      setOpenUploadDialog(true);
    }
  };
  const handleUpdate = async () => {
    invalidateFileHistory();
    invalidatePageData();
  };

  const handleOnApply = () => {
    setOpenReflectDialog(true);
  };

  const handleDeleteFile = () => {
    setOpenDeleteDialog(true);
  };

  const handleDownloadFile = () => {
    if (!pageData?.downloadFileName) {
      return;
    }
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
            <ButtonText>{t("common:button.register")}</ButtonText>
          </AButton>
        </div>
      </div>
      <ODatabaseConstructionDialog
        open={open && pageData?.downloadFileName !== null}
        onOpenChange={setOpen}
        t={t}
      />
      <ODatabaseConstructionDeleteDialog
        open={openDeleteDialog}
        onOpenChange={setOpenDeleteDialog}
      />
      <ODatabaseConstructionReflectDialog
        open={openReflectDialog}
        onOpenChange={setOpenReflectDialog}
        t={t}
      />
      <ODatabaseConstructionUploadDialog
        open={openUploadDialog && pageData?.uploadFileName !== null}
        selectedFile={selectedFile}
        setSelectedFile={setSelectedFile}
        onOpenChange={setOpenUploadDialog}
        t={t}
      />
    </>
  );
};
