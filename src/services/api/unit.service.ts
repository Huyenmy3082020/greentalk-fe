import { get } from "../axios";

import type { Unit } from "@/types";

import { API_ENDPOINTS } from "@/lib/configs";

export const unitService = {
  /**
   * Get unit list
   */
  async getUnitList(): Promise<Unit[]> {
    const response = await get<Unit[]>(API_ENDPOINTS.UNIT.GET_LIST);
    return response.data;
  },
};
