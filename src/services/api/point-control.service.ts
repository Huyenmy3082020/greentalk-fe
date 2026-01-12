import { get } from "../axios";

import type { ControlListPoint } from "@/types";

import { API_ENDPOINTS } from "@/lib/configs";

export const pointControlService = {
  /**
   * Get point control list info
   */
  async getPointControlListInfo(): Promise<ControlListPoint[]> {
    const response = await get<ControlListPoint[]>(API_ENDPOINTS.POINT_CONTROL.GET_LIST);
    return response.data;
  },
};
