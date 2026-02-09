import queryString from "query-string";

import type {
  PointListQueryParams,
  PointControlIndividual,
  PointControlIndividualRequest,
  PointDetailResponse,
  PointListPageResponse,
  PointUpdateControlIndividualRequest,
  PointUpdateControlIndividualResponse,
  PointSelectSurvicesQuery,
  PointAlertDetailResponse,
} from "@/types";

import { API_ENDPOINTS } from "@/lib/configs";
import { get, put } from "@/services/axios";

export const listService = {
  async getPoints(filter: PointListQueryParams): Promise<PointListPageResponse> {
    const queryParams = filter ? queryString.stringify(filter) : "";

    const response = await get<PointListPageResponse>(`${API_ENDPOINTS.LIST.GET}?${queryParams}`);
    return response.data;
  },

  /**
   * Get control individual
   */
  async getControlInvidual(query: PointControlIndividualRequest) {
    const queryParams = query ? queryString.stringify(query) : "";

    const response = await get<PointControlIndividual>(
      `${API_ENDPOINTS.LIST.CONTROL_INDIVIDUAL}?${queryParams}`,
    );

    return response.data;
  },

  /**
   * Update control individual
   */
  async updateControlInvidual(payload: PointUpdateControlIndividualRequest) {
    const response = await put<PointUpdateControlIndividualResponse>(
      API_ENDPOINTS.LIST.UPDATE,
      payload,
    );
    return response.data;
  },
  /**
   * Get point detail
   */
  async getPointDetail(pointId: string): Promise<PointDetailResponse> {
    const queryParams = pointId ? queryString.stringify({ pointId }) : "";

    const response = await get<PointDetailResponse>(`${API_ENDPOINTS.LIST.DETAIL}?${queryParams}`);
    return response.data;
  },

  /**
   * Get alert detail
   */
  async getAlertDetail(query: PointSelectSurvicesQuery): Promise<PointAlertDetailResponse> {
    const queryParams = query ? queryString.stringify(query) : null;

    const response = await get<PointAlertDetailResponse>(
      `${API_ENDPOINTS.LIST.ALERT_DETAIL}?${queryParams}`,
    );
    return response.data;
  },
};
