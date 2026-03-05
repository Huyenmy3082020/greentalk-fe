import { Download } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { ODailyReportDateRange } from "./o-daily-report-date-range";
import { defaultODailyReportExport } from "./o-daily-report-default";
import { ODailyReportFileType } from "./o-daily-report-file-type";
import { ReportUnitCard } from "./o-daily-report-unit-card";

import type { ASelectOption } from "@/components/atoms/a-select/a-select.types";
import type { DailyReportExportValue } from "@/types";

import { AButton } from "@/components/atoms/a-button";

export function ODailyReportExport() {
  const { t } = useTranslation(["daily-report", "common"]);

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

  const comparisonOptions: ASelectOption[] = [
    {
      value: "none",
      label: t("daily-report:export.comparison.none", "比較なし"),
    },
    {
      value: "previous_period",
      label: t("daily-report:export.comparison.previousPeriod", "前期間と比較"),
    },
    {
      value: "previous_year",
      label: t("daily-report:export.comparison.previousYear", "前年比較"),
    },
  ];

  // Disable future dates - only allow up to today
  const today = new Date();
  today.setHours(23, 59, 59, 999);

  const handleDownload = () => {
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
          comparisonOptions={comparisonOptions}
          valueExport={valueExport}
          setValueExport={setValueExport}
          checkboxLabel={t("dailyReportCheckbox")}
          switchName="outputDaily"
          selectName="compareDateDailySelect"
          checkboxName="extremumDailyCheck"
        />
        <ReportUnitCard
          switchLabel={t("monthlyReport")}
          comparisonOptions={comparisonOptions}
          valueExport={valueExport}
          setValueExport={setValueExport}
          checkboxLabel={t("monthlyReportCheckbox")}
          switchName="outputMonthly"
          selectName="compareDateMonthlySelect"
          checkboxName="extremumMonthlyCheck"
        />
        <ReportUnitCard
          switchLabel={t("annualReport")}
          comparisonOptions={comparisonOptions}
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
        <AButton iconLeft={<Download />} size="lg" onClick={handleDownload}>
          {t("Export")}
        </AButton>
      </div>
    </div>
  );
}
