import { get } from "../axios";

import type { ControlGroup, ControlListPoint, ControlListPointQuery } from "@/types";

import { API_ENDPOINTS } from "@/lib/configs";

export const pointControlService = {
  /**
   * Get point control list info
   */
  async getPointControlListInfo(params?: ControlListPointQuery): Promise<ControlListPoint[]> {
    const response = await get<ControlListPoint[]>(API_ENDPOINTS.POINT_CONTROL.GET_LIST(params));
    return response.data;
  },

  /**
   * Get group control list info
   */
  async getGroupControlListInfo(): Promise<ControlGroup[]> {
    const response = await get<ControlGroup[]>(API_ENDPOINTS.POINT_CONTROL.GET_GROUP_CONTROL_LIST);
    return response.data;
  },
};
