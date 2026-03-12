import { Download } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { ODailyReportDateRange } from "./o-daily-report-date-range";
import {
  compareDateAnnualOptions,
  compareDateDailyOptions,
  compareDateMonthlyOptions,
  defaultODailyReportExport,
} from "./o-daily-report-default";
import { ODailyReportFileType } from "./o-daily-report-file-type";
import { ReportUnitCard } from "./o-daily-report-unit-card";

import type {
  DailyReportExportValue,
  DailyReportExportValueParams,
  DailyReportListPage,
} from "@/types";

import { AButton } from "@/components/atoms/a-button";
import { formatDateTime } from "@/lib/helpers";
import { notification } from "@/lib/notification";
import { useReportMutations } from "@/services/hooks";

export function ODailyReportExport({ selectedRows }: { selectedRows: DailyReportListPage[] }) {
  const { t } = useTranslation(["daily-report", "common"]);

  const { downloadDailyReportMutation, isLoadingDownloadDaily } = useReportMutations();

  const [valueExport, setValueExport] = useState<DailyReportExportValue>({
    dateFrom: defaultODailyReportExport.dateFrom,
    dateTo: defaultODailyReportExport.dateTo,
    outputDaily: defaultODailyReportExport.outputDaily,
    compareDateDailySelect: defaultODailyReportExport.compareDateDailySelect,
    extremumDailyCheck: defaultODailyReportExport.extremumDailyCheck,

    outputMonthly: defaultODailyReportExport.outputMonthly,
    compareDateMonthlySelect: defaultODailyReportExport.compareDateMonthlySelect,
    extremumMonthlyCheck: defaultODailyReportExport.extremumMonthlyCheck,

    outputAnnual: defaultODailyReportExport.outputAnnual,
    compareDateAnnualSelect: defaultODailyReportExport.compareDateAnnualSelect,
    extremumAnnualCheck: defaultODailyReportExport.extremumAnnualCheck,
    fileType: defaultODailyReportExport.fileType,
  });

  // Disable future dates - only allow up to today
  const today = new Date();
  today.setHours(23, 59, 59, 999);

  const handleDownload = async () => {
    try {
      const isDailyOff = valueExport.outputDaily === 0;
      const isMonthlyOff = valueExport.outputMonthly === 0;
      const isAnnualOff = valueExport.outputAnnual === 0;
      if (!selectedRows.length) {
        notification.warning(t("validation.selectPoints"));
        return;
      }

      if (isDailyOff && isMonthlyOff && isAnnualOff) {
        notification.warning(t("validation.report"));
        return;
      }
      const downloadFilter: DailyReportExportValueParams = {
        ...valueExport,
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
        compareDateDailySelect: isDailyOff ? "0" : valueExport.compareDateDailySelect,
        compareDateMonthlySelect: isMonthlyOff ? "0" : valueExport.compareDateMonthlySelect,
        compareDateAnnualSelect: isAnnualOff ? "0" : valueExport.compareDateAnnualSelect,

        extremumDailyCheck: isDailyOff ? false : valueExport.extremumDailyCheck,
        extremumMonthlyCheck: isMonthlyOff ? false : valueExport.extremumMonthlyCheck,
        extremumAnnualCheck: isAnnualOff ? false : valueExport.extremumAnnualCheck,
      };
      const blob = await downloadDailyReportMutation(downloadFilter);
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

  return (
    <div className="mt-4 rounded-2xl bg-card p-4 shadow-sm">
      {/* Top controls: date range + file format */}
      <div className="grid gap-6 md:grid-cols-[minmax(0,2fr)_minmax(0,1.5fr)] items-start">
        <ODailyReportDateRange value={valueExport} onChange={setValueExport} today={today} />
        <ODailyReportFileType value={valueExport} onChange={setValueExport} />
      </div>

      {/* Report type cards */}
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <ReportUnitCard
          switchLabel={t("dailyReport")}
          comparisonOptions={compareDateDailyOptions(t)}
          valueExport={valueExport}
          setValueExport={setValueExport}
          checkboxLabel={t("dailyReportCheckbox")}
          switchName="outputDaily"
          selectName="compareDateDailySelect"
          checkboxName="extremumDailyCheck"
        />
        <ReportUnitCard
          switchLabel={t("monthlyReport")}
          comparisonOptions={compareDateMonthlyOptions(t)}
          valueExport={valueExport}
          setValueExport={setValueExport}
          checkboxLabel={t("monthlyReportCheckbox")}
          switchName="outputMonthly"
          selectName="compareDateMonthlySelect"
          checkboxName="extremumMonthlyCheck"
        />
        <ReportUnitCard
          switchLabel={t("annualReport")}
          comparisonOptions={compareDateAnnualOptions(t)}
          valueExport={valueExport}
          setValueExport={setValueExport}
          checkboxLabel={t("annualReportCheckbox")}
          switchName="outputAnnual"
          selectName="compareDateAnnualSelect"
          checkboxName="extremumAnnualCheck"
        />
      </div>

      {/* Action */}
      <div className="mt-6 flex justify-end">
        <AButton
          loading={isLoadingDownloadDaily}
          iconLeft={<Download />}
          size="lg"
          onClick={handleDownload}
        >
          {t("Export")}
        </AButton>
      </div>
    </div>
  );
}
