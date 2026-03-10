export type DailyReportQueryParams = {
  groupId: string;
};

export type DailyReportListPage = {
  pointName: string;
  group1: string;
  group2: string;
  pointId: number;
};
export type DailyReportExportValue = {
  dateFrom: Date | undefined;
  dateTo: Date | undefined;

  outputDaily: number;
  compareDateDailySelect: string;
  extremumDailyCheck: boolean;

  outputMonthly: number;
  compareDateMonthlySelect: string;
  extremumMonthlyCheck: boolean;

  outputAnnual: number;
  compareDateAnnualSelect: string;
  extremumAnnualCheck: boolean;

  fileType: string;
  pointIds?: number[];
};

export type DailyReportExportValueParams = Omit<DailyReportExportValue, "dateFrom" | "dateTo"> & {
  dateFrom: string;
  dateTo: string;
};
export type ReportExportFormat = "pdf" | "csv";

export type ReportUnitKey = "daily" | "monthly" | "yearly";
