import queryString from "query-string";

import type {
  ApiListData,
  ApiResponse,
  SurveillanceInfo,
  SurveillanceInfoListParams,
} from "@/types";

import { API_ENDPOINTS } from "@/lib/configs";
import { del, get } from "@/services/axios";

export const surveillanceInfoService = {
  /**
   * Get surveillance info list.
   */
  async getSurveillanceInfoList(payload?: SurveillanceInfoListParams): Promise<SurveillanceInfo[]> {
    const queryParams = payload ? queryString.stringify(payload) : "";
    const response = await get<ApiListData<SurveillanceInfo>>(
      `${API_ENDPOINTS.SURVEILLANCE_INFO.GET_LIST}?${queryParams}`,
    );
    return response.data.content;
  },

  /**
   * Get surveillance detail by point id.
   */
  async getSurveillanceInfoDetail(surveillanceId?: string): Promise<SurveillanceInfo> {
    const response = await get<SurveillanceInfo>(
      API_ENDPOINTS.SURVEILLANCE_INFO.GET_DETAIL(surveillanceId),
    );
    return response.data;
  },

  /**
   * Delete surveillance info by point id.
   */
  async deleteSurveillanceInfo(surveillanceId: string): Promise<ApiResponse<SurveillanceInfo>> {
    return await del<SurveillanceInfo>(API_ENDPOINTS.SURVEILLANCE_INFO.DELETE(surveillanceId));
  },
};
