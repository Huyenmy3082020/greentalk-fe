import { del, get } from "../axios";

import type { PointGroup, PointGroupPoint } from "@/types";

import { API_ENDPOINTS } from "@/lib/configs";

export const pointGroupService = {
  /**
   * Get point group list
   */
  async getPointGroupList(isGetAi?: boolean): Promise<PointGroup[]> {
    const response = await get<PointGroup[]>(API_ENDPOINTS.POINT_GROUP.GET_LIST, { isGetAi });
    return response.data;
  },
  /**
   * Delete point group
   */
  async deletePointGroup(pointGroupId: string): Promise<void> {
    const response = await del<void>(API_ENDPOINTS.POINT_GROUP.DELETE(pointGroupId));
    return response.data;
  },
  async getPointGroupPoints(): Promise<PointGroupPoint[]> {
    const response = await get<PointGroupPoint[]>(API_ENDPOINTS.POINT_GROUP.GET_POINTS);
    return response.data;
  },
};
