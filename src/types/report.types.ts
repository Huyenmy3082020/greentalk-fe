export interface DemandDataPoint {
  pointId: string;
  pointName: string;
  groupName1: string;
  groupName2: string;
}

export type ReportType = "daily" | "weekly" | "monthly" | "yearly";

export type FileFormat = "pdf" | "csv";

export interface DemandDataReportExportParams {
  pointIds: string[];
  startDate: string;
  endDate: string;
  fileFormat: FileFormat;
  reportType: ReportType;
}
