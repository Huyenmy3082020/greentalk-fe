import queryString from "query-string";

import { get, post } from "../axios";

import type {
  ApiResponse,
  SurveillanceControlListParams,
  SurveillanceControlResponse,
} from "@/types";

import { API_ENDPOINTS } from "@/lib/configs";

export const surveillanceControlService = {
  async getSurveillanceControlList(
    queryParams?: SurveillanceControlListParams,
  ): Promise<SurveillanceControlResponse> {
    const queryStr = queryParams ? queryString.stringify(queryParams) : "";
    const response = await get<SurveillanceControlResponse>(
      `${API_ENDPOINTS.SURVEILLANCE_CONTROL.GET_LIST}?${queryStr}`,
    );
    return response.data;
  },
  async registerControlSetting(body: SurveillanceControlResponse): Promise<ApiResponse<string>> {
    return await post<string>(`${API_ENDPOINTS.SURVEILLANCE_CONTROL.REGISTER}`, body);
  },
};
