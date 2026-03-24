import queryString from "query-string";

import { get, post } from "../axios";

import type {
  ListAoEnum,
  ApiResponse,
  SearchPoint,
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

  async getSurveillanceControlPointList(queryParams: { groupId?: string }): Promise<SearchPoint[]> {
    const queryStr = queryParams.groupId ? queryString.stringify(queryParams) : "";
    const response = await get<SearchPoint[]>(
      `${API_ENDPOINTS.SURVEILLANCE_CONTROL.GET_LIST_POINT}?${queryStr}`,
    );
    return response.data;
  },

  async getListAoEnumPoint(queryParams: { groupId: string }): Promise<ListAoEnum> {
    const response = await get<ListAoEnum>(
      API_ENDPOINTS.SURVEILLANCE_CONTROL.GET_LIST_ENUM_POINT(queryParams.groupId),
    );
    return response.data;
  },
};
