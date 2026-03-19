import queryString from "query-string";

import type {
  ApiListData,
  ApiResponse,
  DeleteSurveillanceSettingsQueryParams,
  SurveillanceDetail,
  SurveillanceInfo,
  SurveillanceInfoListParams,
  SurveillanceTermDetail,
  SurveillanceTermDetailQueryParams,
  UpdateSurveillanceTermBasicInfoRequest,
  UpdateSurveillanceTermPeriodDateRequest,
} from "@/types";

import { API_ENDPOINTS } from "@/lib/configs";
import { del, get, put } from "@/services/axios";

export const surveillanceInfoService = {
  /**
   * Get surveillance info list.
   */
  async getSurveillanceInfoList(
    queryParams?: SurveillanceInfoListParams,
  ): Promise<SurveillanceInfo[]> {
    const queryStr = queryParams ? queryString.stringify(queryParams) : "";
    const response = await get<ApiListData<SurveillanceInfo>>(
      `${API_ENDPOINTS.SURVEILLANCE_INFO.GET_LIST}?${queryStr}`,
    );
    return response.data.content;
  },

  /**
   * Get surveillance detail by point id.
   */
  async getSurveillanceInfoDetail(surveillanceId?: string): Promise<SurveillanceDetail> {
    const response = await get<SurveillanceDetail>(
      API_ENDPOINTS.SURVEILLANCE_INFO.GET_DETAIL(surveillanceId),
    );
    return response.data;
  },

  /**
   * Get surveillance alert history by point id.
   */

  async getSurveillanceInfoDetailAlert(surveillanceId?: string): Promise<SurveillanceDetail> {
    const params = {
      surveillanceId,
    };
    const response = await get<SurveillanceDetail>(
      API_ENDPOINTS.SURVEILLANCE_INFO.GET_ALERT_HISTORY,
      params,
    );
    return response.data;
  },

  /**
   * Delete surveillance info
   */
  async deleteSurveillanceInfo(surveillanceId: string): Promise<ApiResponse<SurveillanceInfo>> {
    return await del<SurveillanceInfo>(API_ENDPOINTS.SURVEILLANCE_INFO.DELETE(surveillanceId));
  },

  /**
   * Delete surveillance detail settings
   */
  async deleteSurveillanceSettings(
    queryParams: DeleteSurveillanceSettingsQueryParams,
  ): Promise<ApiResponse<SurveillanceDetail>> {
    const queryStr = queryParams ? queryString.stringify(queryParams) : "";
    return await del<SurveillanceDetail>(
      `${API_ENDPOINTS.SURVEILLANCE_INFO.DELETE_SETTINGS}?${queryStr}`,
    );
  },

  /**
   * Get surveillance term info detail
   */

  async getSurveillanceTermDetail(
    queryParams: SurveillanceTermDetailQueryParams,
  ): Promise<SurveillanceTermDetail> {
    const queryStr = queryParams ? queryString.stringify(queryParams) : "";
    const response = await get<SurveillanceTermDetail>(
      `${API_ENDPOINTS.SURVEILLANCE_INFO.GET_TERM_DETAIL}?${queryStr}`,
    );
    return response.data;
  },

  /**
   * Update Surveillance Term Period Date Section
   */
  async updateSurveillanceTermPerioDate(
    request?: UpdateSurveillanceTermPeriodDateRequest,
  ): Promise<ApiResponse<void>> {
    return await put<void>(API_ENDPOINTS.SURVEILLANCE_INFO.UPDATE_TERM_PERIOD_DATE, request);
  },

  /**
   * Update Surveillance Term Basic Info Section
   */

  async updateSurveillanceTermBasicInfo(
    request?: UpdateSurveillanceTermBasicInfoRequest,
  ): Promise<ApiResponse<void>> {
    return await put<void>(API_ENDPOINTS.SURVEILLANCE_INFO.UPDATE_TERM_BASIC_INFO, request);
  },

  /**
   * Delete Monitoring Period
   */
};
