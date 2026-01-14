import { get } from "../axios";

import type { PointGroup } from "@/types";

import { API_ENDPOINTS } from "@/lib/configs";

export const pointGroupService = {
  /**
   * Get point group list
   */
  async getPointGroupList(): Promise<PointGroup[]> {
    const response = await get<PointGroup[]>(API_ENDPOINTS.POINT_GROUP.GET_LIST);
    return response.data;
  },
};
