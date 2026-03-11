import axios from "axios";

import axiosInstance, { get } from "../axios";

import type { BlobDownloadResponse, DemandDataPoint, DemandDataReportExportParams } from "@/types";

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
   * Download demand data report as blob with filename from server.
   * @param params - Export parameters (pointIds, dateRange, format, reportType)
   * @returns Blob and filename extracted from Content-Disposition header
   * @throws Re-throws with parsed JSON error when server returns error (e.g. 400)
   */
  async downloadDemandDataReport(
    params: DemandDataReportExportParams,
  ): Promise<BlobDownloadResponse> {
    try {
      const response = await axiosInstance.post(
        API_ENDPOINTS.REPORT_DEMAND.DOWNLOAD_DEMAND_DATA,
        params,
        { responseType: "blob" },
      );

      const contentDisposition = response.headers["content-disposition"] ?? "";
      const filenameMatch = contentDisposition.match(
        /filename\*?=(?:UTF-8''|utf-8'')?"?([^";\s]+)"?/i,
      );
      const filename = filenameMatch
        ? decodeURIComponent(filenameMatch[1])
        : "demand-data-report.zip";

      return { blob: response.data as Blob, filename };
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.data instanceof Blob) {
        const text = await error.response.data.text();
        try {
          error.response.data = JSON.parse(text);
        } catch {
          console.error("Error parsing error response data", text);
        }
      }
      throw error;
    }
  },
};
