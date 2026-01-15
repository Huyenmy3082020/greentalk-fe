import queryString from "query-string";

import type {
  ApiResponse,
  PointInfo,
  PointInfoListRequest,
  PointInfoListResponse,
  PointInfoUpsertPayload,
} from "@/types";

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
  async getPointInfoDetail(pointInfoId: number): Promise<PointInfo> {
    const response = await get<PointInfo>(API_ENDPOINTS.POINT_INFO.DETAIL(String(pointInfoId)));
    return response.data;
  },
  /**
   * Create point info
   */
  async createPointInfo(payload: PointInfoUpsertPayload): Promise<PointInfo> {
    const response = await post<PointInfo, PointInfoUpsertPayload>(
      API_ENDPOINTS.POINT_INFO.CREATE,
      payload,
    );
    return response.data;
  },
  /**
   * Update point info
   */
  async updatePointInfo(pointInfoId: number, payload: PointInfoUpsertPayload): Promise<PointInfo> {
    const response = await put<PointInfo, PointInfoUpsertPayload>(
      API_ENDPOINTS.POINT_INFO.UPDATE(String(pointInfoId)),
      payload,
    );
    return response.data;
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
