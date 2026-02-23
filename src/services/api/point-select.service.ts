import queryString from "query-string";

import { get } from "../axios";

import type { DemandPointSelect, DemandPointSelectQueryParams } from "@/types";

import { API_ENDPOINTS } from "@/lib/configs";
import { formatDateTime } from "@/lib/helpers";

export const pointSelectService = {
  /**
   * Demand Select Point
   */
  async getDemandPointSelectList(
    queryParams: DemandPointSelectQueryParams,
  ): Promise<DemandPointSelect[]> {
    const query = queryString.stringify({
      ...queryParams,
      date: formatDateTime(queryParams.date, "API_WITH_TIME"),
    });
    const response = await get<DemandPointSelect[]>(
      `${API_ENDPOINTS.POINT.DEMAND_SELECT_POINT}?${query}`,
    );

    return response.data;
  },
};
