import queryString from "query-string";

import type {
  GraphicGetPointStatusParam,
  GraphicGetPointStatusResponse,
  GraphicListResponse,
  GraphicObjectQueryParams,
  GraphicObjectResponse,
} from "@/types";

import { API_ENDPOINTS } from "@/lib/configs";
import { get, post } from "@/services/axios";

export const graphicService = {
  /**
   * GET graphic layout/config
   */
  async getGraphicObject(filter: GraphicObjectQueryParams): Promise<GraphicObjectResponse> {
    const params = queryString.stringify(filter);
    const response = await get<GraphicObjectResponse>(`${API_ENDPOINTS.GRAPHIC.GET}?${params}`);
    return response.data;
  },
  /**
   * GET graphic point status
   */
  async getGraphicPointStatus(
    params: GraphicGetPointStatusParam,
  ): Promise<GraphicGetPointStatusResponse> {
    const response = await get<GraphicGetPointStatusResponse>(
      `${API_ENDPOINTS.GRAPHIC.GET_POINT_STATUS(params.graphicId, params.graphicObjectId)}`,
    );
    return response.data;
  },

  /**
   * GET graphic list
   */
  async getGraphicList(): Promise<GraphicListResponse> {
    const response = await get<GraphicListResponse>(`${API_ENDPOINTS.GRAPHIC.GET_LIST}`);
    return response.data;
  },
  /**
   * create graphic
   */
  async createGraphic(): Promise<GraphicListResponse> {
    const response = await post<GraphicListResponse>(`${API_ENDPOINTS.GRAPHIC.CREATE}`);
    return response.data;
  },
  /**
   * lock Secession
   */
  async lockSecession(): Promise<GraphicListResponse> {
    const response = await post<GraphicListResponse>(`${API_ENDPOINTS.GRAPHIC.LOCK_SECESSION}`);
    return response.data;
  },
};
