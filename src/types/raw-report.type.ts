export type RawDataReportQueryParams = {
  groupId: string;
};

export type RawDataReportListPage = {
  pointName: string;
  group1: string;
  group2: string;
};

export type RawDataReportExportQueryParams = {
  dateFrom: Date | undefined;
  dateTo: Date | undefined;
};
