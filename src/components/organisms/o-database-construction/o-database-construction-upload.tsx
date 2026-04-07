import { Upload } from "lucide-react";
import React from "react";
import { useTranslation } from "react-i18next";

import { AButton } from "@/components/atoms/a-button";
import { FolderIcon } from "@/components/atoms/a-icon/folder-icon";
import { Body2, ButtonText, H6 } from "@/components/atoms/a-typography";
import { Separator } from "@/components/ui/separator";
import { EMPTY_DATA } from "@/lib/constants";
import { cn } from "@/lib/utils";

interface ODatabaseConstructionUploadProps {
  selectedFile: File | null;
  uploadedAt?: string;
  onFileSelect: (file: File | null) => void;
  onUpload: () => void;
  onDelete?: () => void;
  onApply?: () => void;
  isUploading?: boolean;
  isDeleting?: boolean;
  isApplying?: boolean;
  uploadFileName?: string;
  uploadFileDate?: string;
}

export const ODatabaseConstructionUpload = ({
  selectedFile,
  onFileSelect,
  onUpload,
  onDelete,
  onApply,

  isUploading = false,
  isDeleting = false,
  isApplying = false,
  uploadFileName,
  uploadFileDate,
}: ODatabaseConstructionUploadProps) => {
  const { t } = useTranslation("database-construction");
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleFilePickerClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    onFileSelect(file);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="flex flex-1 flex-col gap-2">
      <H6>{t("uploadSection.title")}</H6>

      <div className="flex h-full flex-col rounded-3xl bg-white px-8 py-8">
        {/* Top content */}
        <div className="flex min-h-[220px] flex-col items-center justify-center">
          <button
            type="button"
            onClick={handleFilePickerClick}
            className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl"
          >
            <div className="flex size-12 items-center justify-center rounded-lg  text-white">
              <FolderIcon className="size-16" />
            </div>

            <Body2 className="text-center text-secondary-foreground">
              {t("uploadSection.selectFile")}
              <span className="text-primary">{t("uploadSection.selectFileHighlight")}</span>
            </Body2>

            <Body2 className="text-center text-slate-400">
              {selectedFile?.name ?? uploadFileName}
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

          <div className="mt-4 flex justify-center">
            <AButton
              onClick={onUpload}
              loading={isUploading}
              disabled={isUploading}
              size="lg"
              iconLeft={<Upload className="size-5" />}
              className="min-w-[190px]"
            >
              <ButtonText>{t("uploadSection.upload")}</ButtonText>
            </AButton>
          </div>
        </div>

        <Separator className="my-4 bg-border" />

        {/* Bottom info + actions */}
        <div className="flex items-end justify-between gap-4">
          <div className="flex flex-col gap-1">
            <Body2 className="text-foreground">{t("uploadSection.uploadedAtLabel")}</Body2>
            <Body2 className="text-muted-foreground">{uploadFileDate || EMPTY_DATA}</Body2>
          </div>

          <div className="flex items-center gap-3">
            <AButton
              onClick={onDelete}
              loading={isDeleting}
              disabled={uploadFileName === null || isUploading}
              variant="outline"
              size="lg"
              className={cn(
                "flex-1 gap-2 text-red-500 border-red-500",
                "hover:text-white hover:bg-red-500",
              )}
            >
              <ButtonText>{t("uploadSection.delete")}</ButtonText>
            </AButton>
            <AButton
              onClick={onApply}
              loading={isApplying}
              disabled={uploadFileName === null || isUploading}
              size="lg"
              className="min-w-[88px]"
            >
              <ButtonText>{t("uploadSection.apply")}</ButtonText>
            </AButton>
          </div>
        </div>
      </div>
    </div>
  );
};
