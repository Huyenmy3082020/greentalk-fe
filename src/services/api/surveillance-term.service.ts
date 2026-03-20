import queryString from "query-string";

import type {
  ApiResponse,
  CheckSurveillanceTermRegisterPeriodRequest,
  DeleteSurveillanceTermMonitoringParams,
  GetSurveillanceTermMonitoringSpecialParams,
  SurveillanceTermDetail,
  SurveillanceTermDetailQueryParams,
  UpdateSurveillanceTermBasicInfoRequest,
  UpdateSurveillanceTermPeriodDateRequest,
} from "@/types";

import { API_ENDPOINTS } from "@/lib/configs";
import { del, get, post, put } from "@/services/axios";

export const surveillanceTermService = {
  /**
   * Get surveillance term info detail
   */

  async getSurveillanceTermDetail(
    queryParams: SurveillanceTermDetailQueryParams,
  ): Promise<ApiResponse<SurveillanceTermDetail>> {
    const queryStr = queryParams ? queryString.stringify(queryParams) : "";
    return await get<SurveillanceTermDetail>(
      `${API_ENDPOINTS.SURVEILLANCE_TERM.GET_TERM_DETAIL}?${queryStr}`,
    );
  },

  /**
   * Update Surveillance Term Period Date Section
   */
  async updateSurveillanceTermPerioDate(
    request?: UpdateSurveillanceTermPeriodDateRequest,
  ): Promise<ApiResponse<void>> {
    return await put<void>(API_ENDPOINTS.SURVEILLANCE_TERM.UPDATE_TERM_PERIOD_DATE, request);
  },

  /**
   * Update Surveillance Term Basic Info Section
   */
  async updateSurveillanceTermBasicInfo(
    request?: UpdateSurveillanceTermBasicInfoRequest,
  ): Promise<ApiResponse<void>> {
    return await put<void>(API_ENDPOINTS.SURVEILLANCE_TERM.UPDATE_TERM_BASIC_INFO, request);
  },

  /**
   * Delete Monitoring Period
   */
  async deleteSurveillanceTermMonitoring(
    params?: DeleteSurveillanceTermMonitoringParams,
  ): Promise<ApiResponse<SurveillanceTermDetail>> {
    return await del<SurveillanceTermDetail>(API_ENDPOINTS.SURVEILLANCE_TERM.DELETE_MONITORING, {
      data: params,
    });
  },

  /**
   * Get Monitoring Special List
   */
  async getSurveillanceTermMonitoringSpecial(
    params?: GetSurveillanceTermMonitoringSpecialParams,
  ): Promise<SurveillanceTermDetail> {
    const response = await get<SurveillanceTermDetail>(
      API_ENDPOINTS.SURVEILLANCE_TERM.GET_MONITORING_SPECIAL,
      params,
    );
    return response.data;
  },

  /**
   *  Check Register Period Date
   */

  async checkSurveillanceTermRegisterPeriod(
    request?: CheckSurveillanceTermRegisterPeriodRequest,
  ): Promise<ApiResponse<void>> {
    return await post<void>(API_ENDPOINTS.SURVEILLANCE_TERM.CHECK_REGISTER_PERIOD, request);
  },
};
