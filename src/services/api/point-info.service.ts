import queryString from "query-string";

import type { ApiResponse, PointInfo, PointInfoListRequest, PointInfoListResponse } from "@/types";

import { API_ENDPOINTS } from "@/lib/configs";
import { del, get, post, put } from "@/services/axios";

export const pointInfoService = {
  /**
   * Get point info list
   */
  async getPointInfoList(payload?: PointInfoListRequest): Promise<PointInfoListResponse> {
    const queryParams = payload ? queryString.stringify(payload) : "";
    const response = await get<PointInfoListResponse>(
      `${API_ENDPOINTS.POINT_INFO.GET_LIST}?${queryParams}`,
    );
    return response.data;
  },
  /**
   * Get point info detail
   */
  async getPointInfoDetail(pointInfoId: string): Promise<PointInfo> {
    const response = await get<PointInfo>(API_ENDPOINTS.POINT_INFO.DETAIL(pointInfoId));
    return response.data;
  },
  /**
   * Create point info
   */
  async createPointInfo(payload: PointInfo): Promise<ApiResponse<PointInfo>> {
    return await post<PointInfo, PointInfo>(API_ENDPOINTS.POINT_INFO.CREATE, payload);
  },
  /**
   * Update point info
   */
  async updatePointInfo(payload: PointInfo): Promise<ApiResponse<PointInfo>> {
    return await put<PointInfo, PointInfo>(API_ENDPOINTS.POINT_INFO.UPDATE, payload);
  },
  /**
   * Delete point info
   */
  async deletePointInfo(pointInfoIds: string[]): Promise<ApiResponse<void>> {
    const payload = {
      checkboxList: pointInfoIds,
    };
    return await del<void>(API_ENDPOINTS.POINT_INFO.DELETE, {
      data: payload,
    });
  },
};
