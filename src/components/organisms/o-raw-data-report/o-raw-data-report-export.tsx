import { Download } from "lucide-react";
import React from "react";
import { useTranslation } from "react-i18next";

import { defaultORawDataReportExport } from "./o-raw-data-report-default";

import type { RawDataReportExportQueryParams } from "@/types/raw-report.type";

import { AButton } from "@/components/atoms/a-button";
import { ADatePicker } from "@/components/atoms/a-date-picker/a-date-picker";
import { cn } from "@/lib/utils";

export const ORawDataReportExport = () => {
  const { t } = useTranslation(["raw-data-report", "daily-report"]);
  const [valueExport, setValueExport] = React.useState<RawDataReportExportQueryParams>({
    dateFrom: defaultORawDataReportExport.dateFrom,
    dateTo: defaultORawDataReportExport.dateTo,
  });

  const handleStartDateSelect = (date?: Date) => {
    if (date) {
      date.setHours(0, 0, 0, 0);
    }
    setValueExport((prev) => ({
      ...prev,
      dateFrom: date ?? new Date(),
    }));
  };

  const handleEndDateSelect = (date?: Date) => {
    if (date) {
      date.setHours(0, 0, 0, 0);
    }
    setValueExport((prev) => ({
      ...prev,
      dateTo: date ?? new Date(),
    }));
  };
  // Disable future dates - only allow up to today
  const today = new Date();
  today.setHours(23, 59, 59, 999);

  const handleDownload = () => {
    // TODO: wire up export API
    // console.log({ valueExport, exportFormat, dailyEnabled, monthlyEnabled, yearlyEnabled });
  };
  return (
    <div className={cn("mt-4 rounded-2xl bg-card p-4 shadow-sm space-y-8")}>
      <div className="flex w-full gap-2">
        <ADatePicker
          label={t("daily-report:startDate")}
          selected={valueExport.dateFrom}
          onSelect={handleStartDateSelect}
          disabledDay={{ after: valueExport.dateTo ?? today }}
          calendarProps={{ toMonth: today }}
          classNames={{ wrapper: "flex-1 min-w-0" }}
          className="w-full"
          dateFormat="DISPLAY_WITH_WEEKDAY"
        />

        <span className="flex h-10 w-6 items-center justify-center text-muted-foreground">～</span>

        <ADatePicker
          label={t("daily-report:endDate")}
          selected={valueExport.dateTo}
          onSelect={handleEndDateSelect}
          disabledDay={{
            before: valueExport.dateFrom ?? undefined,
            after: today,
          }}
          calendarProps={{ toMonth: today }}
          classNames={{ wrapper: "flex-1 min-w-0" }}
          className="w-full"
          dateFormat="DISPLAY_WITH_WEEKDAY"
        />
      </div>

      <div className="flex justify-end">
        <AButton onClick={handleDownload} size="lg" iconLeft={<Download />}>
          {t("daily-report:Export")}
        </AButton>
      </div>
    </div>
  );
};
