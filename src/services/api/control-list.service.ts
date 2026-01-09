import { get } from "../axios";

import type { ControlListPoint } from "@/types/control-list.types";

import { API_ENDPOINTS } from "@/lib/configs";

export const controlListInfoService = {
  /**
   * Get control list info
   */
  async getControlListInfo(): Promise<ControlListPoint[]> {
    const response = await get<ControlListPoint[]>(API_ENDPOINTS.CONTROL_LIST_INFO.GET_LIST);
    return response.data;
  },
};
