import { Download, Plus } from "lucide-react";
import { useTranslation } from "react-i18next";

import { AButton } from "@/components/atoms/a-button";
import { H6, ButtonText, Body2 } from "@/components/atoms/a-typography";
import { EMPTY_DATA } from "@/lib/constants";

interface ODatabaseConstructionDownloadProps {
  onCreateFile: () => void;
  onDownload?: () => void;
  isCreating?: boolean;
  isDownloading?: boolean;
  createdAt?: string;
  downloadFileName?: string;
  downloadFileMakeDate?: string;
}

/**
 * Download section card for database construction page.
 * UI based on design:
 * - Top centered create file button
 * - Divider
 * - Bottom left created datetime
 * - Bottom right download button
 */
export const ODatabaseConstructionDownload = ({
  onCreateFile,
  onDownload,
  isCreating = false,
  isDownloading = false,
  downloadFileMakeDate,
  downloadFileName,
}: ODatabaseConstructionDownloadProps) => {
  const { t } = useTranslation("database-construction");

  return (
    <div className="flex flex-1 flex-col gap-2">
      <H6>{t("downloadSection.title")}</H6>

      <div className="flex flex-col rounded-3xl bg-white px-8 py-8">
        {/* Top create file button */}
        <div className="flex min-h-[220px] items-center justify-center">
          <AButton
            onClick={onCreateFile}
            loading={isCreating}
            size="lg"
            iconLeft={<Plus className="size-5" />}
            className="min-w-[255px]"
          >
            <ButtonText>{t("downloadSection.createFile")}</ButtonText>
          </AButton>
        </div>

        {/* Divider */}
        <div className="my-4 h-px w-full bg-border" />

        {/* Bottom info + download */}
        <div className="flex items-end justify-between gap-4">
          <div className="flex flex-col gap-1">
            <Body2 className="text-foreground">{t("downloadSection.createdAtLabel")}</Body2>
            <Body2 className="text-muted-foreground">{downloadFileMakeDate ?? EMPTY_DATA}</Body2>
          </div>

          <AButton
            onClick={onDownload}
            loading={isDownloading}
            disabled={downloadFileName === null}
            size="lg"
            iconLeft={<Download className="size-5" />}
            className="min-w-[180px]"
          >
            <ButtonText>{t("downloadSection.download")}</ButtonText>
          </AButton>
        </div>
      </div>
    </div>
  );
};
