import { get } from "../axios";

import type { ControlGroup, ControlListPoint } from "@/types";

import { API_ENDPOINTS } from "@/lib/configs";

export const pointControlService = {
  /**
   * Get point control list info
   */
  async getPointControlListInfo(queryParam: string): Promise<ControlListPoint[]> {
    const response = await get<ControlListPoint[]>(
      API_ENDPOINTS.POINT_CONTROL.GET_LIST(queryParam),
    );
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
