import queryString from "query-string";

import { get } from "../axios";

import type { ApiResponse, TrendQueryParams, TrendResponse } from "@/types";

import { API_ENDPOINTS } from "@/lib/configs";

export const trendService = {
  /**
   * Get trend data
   */
  async getTrendData(queryParms: TrendQueryParams): Promise<ApiResponse<TrendResponse>> {
    const query = queryString.stringify(queryParms);
    return await get<TrendResponse>(`${API_ENDPOINTS.TREND.GET_TREND_DATA}?${query}`);
  },
};
