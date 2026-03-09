import { Upload } from "lucide-react";
import { useTranslation } from "react-i18next";

import { AButton } from "@/components/atoms/a-button";
import { H6, ButtonText } from "@/components/atoms/a-typography";

interface ODatabaseConstructionDownloadProps {
  onCreateFile: () => void;
  isCreating?: boolean;
}

/**
 * Download section card for database construction page.
 * Renders a white card with a centered "Create File" button.
 * @param onCreateFile - Callback when create file button is clicked
 * @param isCreating - Loading state for create file action
 */
export const ODatabaseConstructionDownload = ({
  onCreateFile,
  isCreating = false,
}: ODatabaseConstructionDownloadProps) => {
  const { t } = useTranslation("database-construction");

  return (
    <div className="flex flex-1 flex-col gap-2">
      <H6>{t("downloadSection.title")}</H6>
      <div className="flex flex-1 items-center justify-center rounded-2xl bg-white">
        <AButton
          onClick={onCreateFile}
          loading={isCreating}
          iconLeft={<Upload className="size-5" />}
        >
          <ButtonText>{t("downloadSection.createFile")}</ButtonText>
        </AButton>
      </div>
    </div>
  );
};
