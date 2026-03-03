import type { DailyReportExportValue } from "@/types";

import { formatDateTime } from "@/lib/helpers";

const currentTime = Date.now();
const sevenDaysAgo = Date.now();
export const VALUE_SWITCH_REPORT = {
  ON: "REPORT_OUTPUT_ON",
  OFF: "REPORT_OUTPUT_OFF",
} as const;

export const FILE_TYPE_REPORT = {
  FILE_TYPE_PDF: "FILE_TYPE_PDF",
  FILE_TYPE_CSV: "FILE_TYPE_CSV",
} as const;

export const defaultODailyReportExport: DailyReportExportValue = {
  dateFrom: new Date(formatDateTime(currentTime, "DISPLAY_WITH_TIME")),
  dateTo: new Date(formatDateTime(sevenDaysAgo, "DISPLAY_WITH_TIME")),

  outputDaily: "REPORT_OUTPUT_OFF",
  compareDateDailySelect: "",
  extremumDailyCheck: "",

  outputMonthly: "REPORT_OUTPUT_OFF",
  compareDateMonthlySelect: "",
  extremumMonthlyCheck: "",

  outputAnnual: "REPORT_OUTPUT_OFF",
  compareDateAnnualSelect: "",
  extremumAnnualCheck: "",
  fileType: FILE_TYPE_REPORT.FILE_TYPE_PDF,
};
