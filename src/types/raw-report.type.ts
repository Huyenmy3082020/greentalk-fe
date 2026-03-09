export type RawDataReportQueryParams = {
  groupId: string;
};

export type RawDataReportListPage = {
  pointName: string;
  group1: string;
  group2: string;
  pointId: number;
};

export type RawDataReportExportQueryParams = {
  dateFrom: Date | undefined;
  dateTo: Date | undefined;
};

export type RawDataDownloadParams = {
  pointIds: number[];
  dateFrom: string;
  dateTo: string;
  fileType?: string;
  outputDaily?: number;
  outputMonthly?: number;
  outputAnnual?: number;
  compareDateDailySelect?: string;
  compareDateMonthlySelect?: string;
  compareDateAnnualSelect?: string;
  extremumDailyCheck?: boolean;
  extremumMonthlyCheck?: boolean;
  extremumAnnualCheck?: boolean;
};

export type MinDateExportRawDataQueryParams = {
  pointIds: number[];
};
