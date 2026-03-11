import queryString from "query-string";

import type {
  DailyReportExportValueParams,
  DailyReportListPage,
  DailyReportQueryParams,
} from "@/types";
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
  async getDailyReportList(params: DailyReportQueryParams): Promise<DailyReportListPage[]> {
    const response = await get<DailyReportListPage[]>(
      `${API_ENDPOINTS.REPORT_DATA.GET_DAILY_REPORT_DATA}?${queryString.stringify(params)}`,
    );
    return response.data;
  },
  async downloadDailyReportData(params: DailyReportExportValueParams): Promise<ArrayBuffer> {
    const response = await post<ArrayBuffer>(
      `${API_ENDPOINTS.REPORT_DATA.DOWNLOAD_DAILY_REPORT_DATA}`,
      params,
      { responseType: "arraybuffer" },
    );
    return response as unknown as ArrayBuffer;
  },
};
