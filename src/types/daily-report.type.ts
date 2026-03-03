export type DailyReportQueryParams = {
  groupId: string;
};

export type DailyReportListPage = {
  pointName: string;
  group1: string;
  group2: string;
};
export type DailyReportExportValue = {
  dateFrom: Date | undefined;
  dateTo: Date | undefined;

  outputDaily: string;
  compareDateDailySelect: string;
  extremumDailyCheck: string;

  outputMonthly: string;
  compareDateMonthlySelect: string;
  extremumMonthlyCheck: string;

  outputAnnual: string;
  compareDateAnnualSelect: string;
  extremumAnnualCheck: string;
  fileType: string;
};

export type ReportExportFormat = "pdf" | "csv";

export type ReportUnitKey = "daily" | "monthly" | "yearly";
