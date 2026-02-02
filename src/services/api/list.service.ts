import queryString from "query-string";

import type { FilterPoint, PointListPageResponse } from "@/types";

import { API_ENDPOINTS } from "@/lib/configs";
import { get } from "@/services/axios";

export const listService = {
  async getPoints(filter: FilterPoint): Promise<PointListPageResponse> {
    const queryParams = filter ? queryString.stringify(filter) : "";

    const response = await get<PointListPageResponse>(`${API_ENDPOINTS.LIST.GET}?${queryParams}`);
    return response.data;
  },
};
