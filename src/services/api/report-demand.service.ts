import { get, post } from "../axios";

import type { DemandDataPoint, DemandDataReportExportParams } from "@/types/report.types";

import { API_ENDPOINTS } from "@/lib/configs";

export const reportService = {
  /**
   * Search demand data points by group ID.
   * @param groupId - Optional group ID to filter by
   * @returns List of demand data points
   */
  async searchDemandDataPoints(groupId?: string): Promise<DemandDataPoint[]> {
    const params = groupId ? { groupId } : {};
    const response = await get<DemandDataPoint[]>(
      API_ENDPOINTS.REPORT_DEMAND.SEARCH_DEMAND_DATA,
      params,
    );
    return response.data;
  },

  /**
   * Download demand data report as blob.
   * @param params - Export parameters (pointIds, dateRange, format, reportType)
   * @returns Blob of the report file
   */
  async downloadDemandDataReport(params: DemandDataReportExportParams): Promise<Blob> {
    const response = await post<Blob>(API_ENDPOINTS.REPORT_DEMAND.DOWNLOAD_DEMAND_DATA, params, {
      responseType: "blob",
    });
    return response.data;
  },
};
