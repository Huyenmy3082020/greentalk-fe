import { Upload } from "lucide-react";
import React from "react";
import { useTranslation } from "react-i18next";

import { AButton } from "@/components/atoms/a-button";
import { FolderIcon } from "@/components/atoms/a-icon/folder-icon";
import { Body2, ButtonText, H6 } from "@/components/atoms/a-typography";
import { Separator } from "@/components/ui/separator";

interface ODatabaseConstructionUploadProps {
  selectedFile: File | null;
  onFileSelect: (file: File | null) => void;
  onUpload: () => void;
  isUploading?: boolean;
}

/**
 * Upload section card for database construction page.
 * Renders a file picker area with folder icon, selected file name,
 * a separator, and an Upload button aligned to the right.
 * @param selectedFile - Currently selected file
 * @param onFileSelect - Callback when a file is selected
 * @param onUpload - Callback when upload button is clicked
 * @param isUploading - Loading state for upload action
 */
export const ODatabaseConstructionUpload = ({
  selectedFile,
  onFileSelect,
  onUpload,
  isUploading = false,
}: ODatabaseConstructionUploadProps) => {
  const { t } = useTranslation("database-construction");
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleFilePickerClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    onFileSelect(file);
    /** Reset input so same file can be re-selected */
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="flex flex-1 flex-col gap-2">
      <H6>{t("uploadSection.title")}</H6>
      <div className="flex flex-col gap-4 rounded-2xl bg-white px-4 py-2">
        {/* File picker area */}
        <button
          type="button"
          onClick={handleFilePickerClick}
          className="flex cursor-pointer flex-col items-center gap-1.5 rounded-lg py-2"
        >
          {/* Folder icon with upload overlay */}
          <div className="flex size-11 items-center justify-center text-primary">
            <FolderIcon className="size-10" />
          </div>
          <Body2 className="text-secondary-foreground">
            {t("uploadSection.selectFile")}
            <span className="text-primary"> {t("uploadSection.selectFileHighlight")}</span>
          </Body2>
          <Body2 className="text-slate-400">
            {selectedFile?.name ?? t("uploadSection.acceptedFormat")}
          </Body2>
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept=".gt"
          onChange={handleFileChange}
          className="hidden"
          aria-label={t("uploadSection.selectFileHighlight")}
        />

        <Separator />

        {/* Upload button */}
        <div className="flex items-center justify-end pb-2">
          <AButton
            onClick={onUpload}
            loading={isUploading}
            disabled={!selectedFile}
            iconLeft={<Upload className="size-5" />}
          >
            <ButtonText>{t("uploadSection.upload")}</ButtonText>
          </AButton>
        </div>
      </div>
    </div>
  );
};
