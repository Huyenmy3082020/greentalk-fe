import { post } from "../axios";

import type { MGHistoryRequestBody, MGHistoryResponse } from "@/types";

import { API_ENDPOINTS } from "@/lib/configs";

export const managementHistoryService = {
  /**
   * Get management graph history data.
   */
  async getManagementHistory(params: MGHistoryRequestBody): Promise<MGHistoryResponse> {
    const response = await post<MGHistoryResponse>(
      API_ENDPOINTS.MANAGEMENT_HISTORY.GET_MANAGEMENT_HISTORY,
      params,
    );

    return response.data;
  },
};
