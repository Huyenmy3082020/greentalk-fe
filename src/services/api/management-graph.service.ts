import queryString from "query-string";

import { get, post } from "../axios";

import type {
  MGRealTimeGroupInfo,
  MGHistoryRequestBody,
  MGHistoryResponse,
  MGRealtimeGraphInfoQueryParams,
  MGRealtimeGraphInfoResponse,
} from "@/types";

import { API_ENDPOINTS } from "@/lib/configs";

export const managementGraphService = {
  /**
   * Get management graph history data.
   */
  async getManagementHistory(params: MGHistoryRequestBody): Promise<MGHistoryResponse> {
    const response = await post<MGHistoryResponse>(
      API_ENDPOINTS.MANAGEMENT_GRAPH.GET_MANAGEMENT_HISTORY,
      params,
    );

    return response.data;
  },

  /**
   * Get management graph realtime data.
   */
  async getManagementGraphInfo(
    queryParams: MGRealtimeGraphInfoQueryParams,
  ): Promise<MGRealtimeGraphInfoResponse> {
    const query = queryString.stringify(
      {
        ...queryParams,
        pointIds: queryParams.pointIds?.length ? queryParams.pointIds : undefined,
      },
      {
        skipNull: true,
        skipEmptyString: true,
        arrayFormat: "none",
      },
    );
    const endpoint = query
      ? `${API_ENDPOINTS.MANAGEMENT_GRAPH.GET_MANAGEMENT_GRAPH_INFO}?${query}`
      : API_ENDPOINTS.MANAGEMENT_GRAPH.GET_MANAGEMENT_GRAPH_INFO;

    const response = await get<MGRealtimeGraphInfoResponse>(endpoint);

    return response.data;
  },

  /**
   * Get Group By RealTime
   */
  async getManagementGroupInfo() {
    const response = await get<MGRealTimeGroupInfo[]>(
      API_ENDPOINTS.MANAGEMENT_GRAPH.GET_GROUP_INFO,
    );
    return response.data;
  },
};
