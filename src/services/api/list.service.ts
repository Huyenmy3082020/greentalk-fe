import type { Point } from "@/types";

import { API_ENDPOINTS } from "@/lib/configs";
import { get } from "@/services/axios";

export const listService = {
  async getPoints(): Promise<Point[]> {
    const response = await get<Point[]>(API_ENDPOINTS.LIST.GET);
    return response.data;
  },
};
