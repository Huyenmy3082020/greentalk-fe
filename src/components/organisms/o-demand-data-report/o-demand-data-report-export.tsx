import { Download } from "lucide-react";
import { useTranslation } from "react-i18next";

import { AButton } from "@/components/atoms/a-button";
import { ADatePicker } from "@/components/atoms/a-date-picker/a-date-picker";
import { CSVIcon, PDFIcon } from "@/components/atoms/a-icon";
import { ARadioGroup } from "@/components/atoms/a-radio-group";
import { Body1, ButtonText, Subtitle2 } from "@/components/atoms/a-typography";
import { cn } from "@/lib/utils";
import { FileFormatValue, ReportTypeValue, type FileFormat, type ReportType } from "@/types";

/** Report type chip options */
const REPORT_TYPE_OPTIONS: { value: ReportType; labelKey: string }[] = [
  { value: ReportTypeValue.DAILY, labelKey: "daily" },
  { value: ReportTypeValue.WEEKLY, labelKey: "weekly" },
  { value: ReportTypeValue.MONTHLY, labelKey: "monthly" },
  { value: ReportTypeValue.YEARLY, labelKey: "yearly" },
];

interface ODemandDataReportExportProps {
  startDate: Date | undefined;
  endDate: Date | undefined;
  fileFormat: FileFormat;
  reportTypes: ReportType[];
  onStartDateChange: (date: Date | undefined) => void;
  onEndDateChange: (date: Date | undefined) => void;
  onFileFormatChange: (format: FileFormat) => void;
  onReportTypesChange: (types: ReportType[]) => void;
  onDownload: () => void;
  isDownloading?: boolean;
}

/**
 * Description: Export configuration section for the demand data report.
 * Renders a date range picker, file format radio group, report type chip
 * selector, and a download button. All state is controlled externally.
 *
 * @param {Date | undefined} startDate - Currently selected start date.
 * @param {Date | undefined} endDate - Currently selected end date.
 * @param {FileFormat} fileFormat - Active file format (`"pdf"` | `"csv"`).
 * @param {ReportType[]} reportTypes - Active report types array.
 * @param {(date: Date | undefined) => void} onStartDateChange - Callback fired when the start date changes.
 * @param {(date: Date | undefined) => void} onEndDateChange - Callback fired when the end date changes.
 * @param {(format: FileFormat) => void} onFileFormatChange - Callback fired when the file format changes.
 * @param {(types: ReportType[]) => void} onReportTypesChange - Callback fired when report type selection changes.
 * @param {() => void} onDownload - Callback fired when the download button is clicked.
 * @param {boolean} [isDownloading=false] - When true, shows a loading spinner on the download button.
 */
export const ODemandDataReportExport = ({
  startDate,
  endDate,
  fileFormat,
  reportTypes,
  onStartDateChange,
  onEndDateChange,
  onFileFormatChange,
  onReportTypesChange,
  onDownload,
  isDownloading = false,
}: ODemandDataReportExportProps) => {
  const { t } = useTranslation("demand-data-report");
  const { t: tCommon } = useTranslation("common");

  const today = new Date();
  today.setHours(23, 59, 59, 999);

  const handleStartDateSelect = (date: Date | undefined) => {
    if (date) {
      date.setHours(0, 0, 0, 0);
    }
    onStartDateChange(date);
  };

  const handleEndDateSelect = (date: Date | undefined) => {
    if (date) {
      date.setHours(23, 59, 59, 999);
    }
    onEndDateChange(date);
  };

  return (
    <div className="flex flex-col items-end gap-8 rounded-2xl bg-white p-4">
      {/* Date range + File format section */}
      <div className="flex w-full flex-col gap-8">
        <div className="flex w-full flex-col gap-6">
          <div className="flex gap-4 sm:gap-8 max-sm:flex-col items-start">
            {/* Date range pickers */}
            <div className="flex max-sm:w-full  gap-2 items-end ">
              <ADatePicker
                label={t("startDate")}
                selected={startDate}
                onSelect={handleStartDateSelect}
                disabledDay={{ after: endDate ?? today }}
                calendarProps={{ toMonth: today }}
                className="w-full sm:w-[165px] lg:w-[230px] h-[44px] bg-white"
                classNames={{
                  label: "bg-white",
                  wrapper: "flex-1 min-w-0",
                }}
                dateFormat="DISPLAY_WITH_WEEKDAY"
              />
              <span className="flex w-6 h-10 items-center justify-center text-gray-400 text-base leading-5">
                ～
              </span>
              <ADatePicker
                label={t("endDate")}
                selected={endDate}
                onSelect={handleEndDateSelect}
                disabledDay={{ before: startDate, after: today }}
                calendarProps={{ toMonth: today }}
                className="w-full sm:w-[165px] lg:w-[230px] h-[44px] bg-white"
                classNames={{
                  label: "bg-white",
                  wrapper: "flex-1 min-w-0",
                }}
                dateFormat="DISPLAY_WITH_WEEKDAY"
              />
            </div>

            {/* File format radio */}
            <div className="flex    flex-1 flex-col gap-2">
              <Subtitle2 className="text-foreground">{t("fileFormat")}</Subtitle2>
              <ARadioGroup
                value={String(fileFormat)}
                onValueChange={(value) => onFileFormatChange(Number(value) as FileFormat)}
                variant="horizontal"
                items={[
                  {
                    id: "format-pdf",
                    value: String(FileFormatValue.PDF),
                    renderItem: () => (
                      <span className="flex items-center gap-1">
                        {t("pdf")} <PDFIcon className="pointer-events-none" />
                      </span>
                    ),
                  },
                  {
                    id: "format-csv",
                    value: String(FileFormatValue.CSV),
                    renderItem: () => (
                      <span className="flex items-center gap-1">
                        {t("csv")} <CSVIcon className="pointer-events-none" />
                      </span>
                    ),
                  },
                ]}
              />
            </div>
          </div>
        </div>

        {/* Report type chips */}
        <div className="flex flex-col gap-2">
          <Subtitle2 className="text-foreground">{t("fileOutput")}</Subtitle2>
          <div className="flex flex-wrap gap-2">
            {REPORT_TYPE_OPTIONS.map((option) => {
              const isActive = reportTypes.includes(option.value);
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => {
                    const next = isActive
                      ? reportTypes.filter((v) => v !== option.value)
                      : [...reportTypes, option.value];
                    onReportTypesChange(next);
                  }}
                  className={cn(
                    "cursor-pointer rounded px-2 py-1.5 border transition-colors",
                    isActive
                      ? "border-primary bg-green-100 text-primary"
                      : "border-gray-200 bg-gray-50 text-gray-400",
                  )}
                >
                  <Body1 className={cn(isActive ? "text-primary" : "text-gray-400")}>
                    {t(option.labelKey)}
                  </Body1>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Download button */}
      <AButton
        onClick={onDownload}
        loading={isDownloading}
        className="min-w-[151px]"
        loadingText={tCommon("button.download")}
        iconLeft={<Download className="size-5" />}
      >
        <ButtonText>{tCommon("button.download")}</ButtonText>
      </AButton>
    </div>
  );
};
