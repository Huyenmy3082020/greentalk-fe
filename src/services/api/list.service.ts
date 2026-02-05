import queryString from "query-string";

import type {
  FilterPoint,
  PointControlIndividual,
  PointControlIndividualRequest,
  PointDetail,
  PointListPageResponse,
  PointUpdateControlIndividualRequest,
  PointUpdateControlIndividualResponse,
} from "@/types";

import { API_ENDPOINTS } from "@/lib/configs";
import { get, put } from "@/services/axios";

export const listService = {
  async getPoints(filter: FilterPoint): Promise<PointListPageResponse> {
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
  async getPointDetail(pointId: string): Promise<PointDetail> {
    const queryParams = pointId ? queryString.stringify({ pointId }) : "";

    const response = await get<PointDetail>(`${API_ENDPOINTS.LIST.DETAIL}?${queryParams}`);
    return response.data;
  },
};
