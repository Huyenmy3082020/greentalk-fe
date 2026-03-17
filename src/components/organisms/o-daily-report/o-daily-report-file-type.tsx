import { useTranslation } from "react-i18next";

import { FILE_TYPE_REPORT } from "./o-daily-report-default";

import type { DailyReportExportValue } from "@/types";

import { AFieldLabel } from "@/components/atoms/a-field";
import { CSVIcon, PDFIcon } from "@/components/atoms/a-icon";
import { ARadio, ARadioItem } from "@/components/atoms/a-radio";

interface ODailyReportFileTypeProps {
  value: DailyReportExportValue;
  onChange: React.Dispatch<React.SetStateAction<DailyReportExportValue>>;
}

export const ODailyReportFileType = ({ value, onChange }: ODailyReportFileTypeProps) => {
  const { t } = useTranslation("daily-report");

  return (
    <div className="flex    flex-1 flex-col gap-2">
      <AFieldLabel className="static mb-1 text-black bg-transparent" label={t("fileType")} />

      <ARadio
        orientation="horizontal"
        value={value.fileType}
        onValueChange={(fileType) =>
          onChange((prev) => ({
            ...prev,
            fileType,
          }))
        }
        className="flex items-center gap-4"
      >
        <ARadioItem
          classNames={{
            label: "flex gap-1 items-center",
          }}
          size="sm"
          value={FILE_TYPE_REPORT.FILE_TYPE_PDF}
        >
          PDF <PDFIcon className="pointer-events-none" />
        </ARadioItem>

        <ARadioItem
          classNames={{
            label: "flex gap-1 items-center",
          }}
          size="sm"
          value={FILE_TYPE_REPORT.FILE_TYPE_CSV}
        >
          CSV <CSVIcon className="pointer-events-none" />
        </ARadioItem>
      </ARadio>
    </div>
  );
};
