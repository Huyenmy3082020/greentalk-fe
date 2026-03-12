import type { DailyReportExportValue } from "@/types";
import type { TFunction } from "i18next";

import { formatDateTime } from "@/lib/helpers";

const currentTime = Date.now();
const sevenDaysAgo = Date.now();
const dateFrom = new Date(currentTime);
dateFrom.setMonth(dateFrom.getMonth() - 1);
export const VALUE_SWITCH_REPORT = {
  ON: 1,
  OFF: 0,
} as const;

export const FILE_TYPE_REPORT = {
  FILE_TYPE_PDF: "PDF",
  FILE_TYPE_CSV: "CSV",
} as const;

export const defaultODailyReportExport: DailyReportExportValue = {
  dateFrom: new Date(formatDateTime(dateFrom, "DISPLAY_WITH_TIME")),
  dateTo: new Date(formatDateTime(sevenDaysAgo, "DISPLAY_WITH_TIME")),

  outputDaily: VALUE_SWITCH_REPORT.OFF,
  compareDateDailySelect: "0",
  extremumDailyCheck: false,

  outputMonthly: VALUE_SWITCH_REPORT.OFF,
  compareDateMonthlySelect: "0",
  extremumMonthlyCheck: false,

  outputAnnual: VALUE_SWITCH_REPORT.OFF,
  compareDateAnnualSelect: "0",
  extremumAnnualCheck: false,
  fileType: FILE_TYPE_REPORT.FILE_TYPE_PDF,
};
export const compareDateDailyOptions = (t: TFunction) => [
  { value: "0", label: t("compareDate.none") },
  { value: "1", label: t("compareDate.previousDay") },
  { value: "2", label: t("compareDate.weekBefore") },
  { value: "3", label: t("compareDate.previousMonth") },
  { value: "4", label: t("compareDate.previousYear") },
];

export const compareDateMonthlyOptions = (t: TFunction) => [
  { value: "0", label: t("compareDate.none") },
  { value: "3", label: t("compareDate.previousMonth") },
  { value: "4", label: t("compareDate.previousYear") },
];

export const compareDateAnnualOptions = (t: TFunction) => [
  { value: "0", label: t("compareDate.none") },
  { value: "4", label: t("compareDate.previousYear") },
];
