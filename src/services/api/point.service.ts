import { get } from "../axios";

import type { PointType } from "@/types";

import { API_ENDPOINTS } from "@/lib/configs";

export const pointService = {
  async getPointTypeList(): Promise<PointType[]> {
    const response = await get<PointType[]>(API_ENDPOINTS.POINT.GET_POINT_TYPE_LIST);
    return response.data;
  },
};
