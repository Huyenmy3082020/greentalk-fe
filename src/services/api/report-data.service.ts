import queryString from "query-string";

import type {
  MinDateExportRawDataQueryParams,
  RawDataDownloadParams,
  RawDataReportListPage,
  RawDataReportQueryParams,
} from "@/types/raw-report.type";

import { API_ENDPOINTS } from "@/lib/configs";
import { get, post } from "@/services/axios";

export const ReportDataService = {
  async getRawDataReportList(params: RawDataReportQueryParams): Promise<RawDataReportListPage[]> {
    const response = await get<RawDataReportListPage[]>(
      `${API_ENDPOINTS.REPORT_DATA.GET_RAW_REPORT_DATA}?${queryString.stringify(params)}`,
    );
    return response.data;
  },
  async downloadRawReportData(params: RawDataDownloadParams): Promise<ArrayBuffer> {
    const response = await post<ArrayBuffer>(
      `${API_ENDPOINTS.REPORT_DATA.DOWNLOAD_RAW_REPORT_DATA}`,
      params,
      { responseType: "arraybuffer" },
    );
    return response as unknown as ArrayBuffer;
  },
  async getMinDateExportRawData(params: MinDateExportRawDataQueryParams): Promise<string> {
    const response = await get<string>(
      `${API_ENDPOINTS.REPORT_DATA.GET_MIN_DATE_EXPORT}?${queryString.stringify(params)}`,
    );
    return response.data;
  },
};
