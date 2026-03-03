import type { RawDataReportExportQueryParams } from "@/types/raw-report.type";

import { formatDateTime } from "@/lib/helpers";

const currentTime = Date.now();
const sevenDaysAgo = Date.now();
export const defaultORawDataReportExport: RawDataReportExportQueryParams = {
  dateFrom: new Date(formatDateTime(currentTime, "DISPLAY_WITH_TIME")),
  dateTo: new Date(formatDateTime(sevenDaysAgo, "DISPLAY_WITH_TIME")),
};
