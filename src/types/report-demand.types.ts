export interface DemandDataPoint {
  pointId: string;
  pointName: string;
  group1: string;
  group2: string;
}

/** File format constant values */
export const FileFormatValue = {
  PDF: 1,
  CSV: 2,
} as const;

/** Report type constant values */
export const ReportTypeValue = {
  DAILY: 1,
  WEEKLY: 2,
  MONTHLY: 3,
  YEARLY: 4,
} as const;

export type ReportType = (typeof ReportTypeValue)[keyof typeof ReportTypeValue];

export type FileFormat = (typeof FileFormatValue)[keyof typeof FileFormatValue];

export interface DemandDataReportExportParams {
  pointIdList: string[];
  dateFrom: string;
  dateTo: string;
  exportType: FileFormat;
  reportTypeList: ReportType[];
}

/** Response type for blob download including filename from server */
export interface BlobDownloadResponse {
  blob: Blob;
  filename: string;
}
