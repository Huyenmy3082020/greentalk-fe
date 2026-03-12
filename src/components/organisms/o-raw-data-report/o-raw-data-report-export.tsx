import { parse } from "date-fns";
import { Download } from "lucide-react";
import React from "react";
import { useTranslation } from "react-i18next";

import { defaultORawDataReportExport } from "./o-raw-data-report-default";

import type {
  RawDataDownloadParams,
  RawDataReportExportQueryParams,
  RawDataReportListPage,
} from "@/types/raw-report.type";

import { AButton } from "@/components/atoms/a-button";
import { ADatePicker } from "@/components/atoms/a-date-picker/a-date-picker";
import { formatDateTime } from "@/lib/helpers";
import { notification } from "@/lib/notification";
import { cn } from "@/lib/utils";
import { useMinDateExportRawDataQuery, useReportMutations } from "@/services/hooks";

export const ORawDataReportExport = ({
  selectedRows,
  data,
}: {
  selectedRows: RawDataReportListPage[];
  data: RawDataReportListPage[];
}) => {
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

  const { downloadRawReportMutation, isLoadingRawDownload } = useReportMutations();

  const handleDownload = async () => {
    try {
      if (!selectedRows.length) {
        notification.warning(t("validation.selectPoints"));
        return;
      }

      const downloadFilter: RawDataDownloadParams = {
        pointIds: selectedRows.map((item) => item.pointId),
        dateFrom: valueExport.dateFrom
          ? formatDateTime(
              new Date(new Date(valueExport.dateFrom).setHours(0, 0, 0, 0)),
              "API_WITH_TIME",
            )
          : "",

        dateTo: valueExport.dateTo
          ? formatDateTime(
              new Date(new Date(valueExport.dateTo).setHours(23, 59, 59, 999)),
              "API_WITH_TIME",
            )
          : "",
      };
      const blob = await downloadRawReportMutation(downloadFilter);
      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `raw_data_${formatDateTime(new Date(), "TIMESTAMP")}.zip`);
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
    } catch (error) {
      void error;
    }
    // TODO: wire up export API
    // console.log({ valueExport, exportFormat, dailyEnabled, monthlyEnabled, yearlyEnabled });
  };

  const { data: MinDateDownload } = useMinDateExportRawDataQuery(
    {
      pointIds: data?.map((item) => Number(item.pointId)),
    },
    !!data?.length,
  );

  //
  const minDate = React.useMemo(() => {
    if (typeof MinDateDownload !== "string") return undefined;

    return parse(MinDateDownload, "yyyy-MM-dd HH:mm:ss.S", new Date());
  }, [MinDateDownload]);

  React.useEffect(() => {
    if (!minDate) return;

    setValueExport((prev) => {
      const newDateFrom =
        prev.dateFrom && minDate.getTime() > prev.dateFrom.getTime() ? minDate : prev.dateFrom;

      const newDateTo =
        prev.dateTo && minDate.getTime() > prev.dateTo.getTime() ? minDate : prev.dateTo;
      return {
        ...prev,
        dateFrom: newDateFrom,
        dateTo: newDateTo,
      };
    });
  }, [minDate]);
  return (
    <div className={cn("mt-4 rounded-2xl bg-card p-4 shadow-sm space-y-8")}>
      <div className="flex w-full items-end gap-2">
        <ADatePicker
          disabled={!MinDateDownload}
          label={t("daily-report:startDate")}
          selected={valueExport.dateFrom}
          onSelect={handleStartDateSelect}
          disabledDay={{
            before: minDate,
            after: valueExport.dateTo ?? today,
          }}
          calendarProps={{ toMonth: today }}
          classNames={{ wrapper: "flex-1 min-w-0", label: "bg-card" }}
          className="w-full"
          dateFormat="DISPLAY_WITH_WEEKDAY"
        />

        <span className="flex text-gray-400 h-9 w-7 items-center justify-center font-bold">～</span>

        <ADatePicker
          disabled={!MinDateDownload}
          label={t("daily-report:endDate")}
          selected={valueExport.dateTo}
          onSelect={handleEndDateSelect}
          disabledDay={{
            before: valueExport.dateFrom ?? undefined,
            after: today,
          }}
          calendarProps={{ toMonth: today }}
          classNames={{ wrapper: "flex-1 min-w-0", label: "bg-card" }}
          className="w-full"
          dateFormat="DISPLAY_WITH_WEEKDAY"
        />
      </div>

      <div className="flex justify-end">
        <AButton
          onClick={handleDownload}
          loading={isLoadingRawDownload}
          size="lg"
          iconLeft={<Download />}
        >
          {t("daily-report:Export")}
        </AButton>
      </div>
    </div>
  );
};
